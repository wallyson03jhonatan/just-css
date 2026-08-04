import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import PalettePanel from '~/components/dashboard/step1/PalettePanel.vue'
import { buildScale } from '~/utils/palette'
import { extractColors, toImagePalette } from '~/utils/extract'

// The ONLY stub in this file. happy-dom here has no canvas adapter
// (`getContext('2d')` → null), so the decode never really runs. Mocking
// `decodeImagePixels` keeps extractColors, toImagePalette, the store and the
// render all real — the test feeds hand-built RGBA bytes through the genuine pipeline.
const { decode } = vi.hoisted(() => ({ decode: vi.fn() }))
mockNuxtImport('decodeImagePixels', () => decode)

// Environment shim (not a shim of the code under test): the global `URL` here is
// Node's, which rejects a happy-dom File with "obj must be an instance of Blob".
// In a real browser `createObjectURL(File)` works — this only restores that
// behavior for the thumbnail's `useObjectUrl`.
URL.createObjectURL = () => 'blob:jc-test'
URL.revokeObjectURL = () => {}

type Rgba = [number, number, number, number?]
const px = (...cols: Rgba[]) => cols.flatMap(([r, g, b, a = 255]) => [r, g, b, a])
const rep = (v: Rgba, n: number): Rgba[] => Array(n).fill(v) as Rgba[]

// 5 distinct colors that the default k=3 groups into the primary/accent/accent-2
// trio. The primary's hue is 32 — ≠ 305, the store default, so the change is observable.
const PIXELS = new Uint8ClampedArray(
  px(
    ...rep([255, 0, 0], 5),
    ...rep([0, 255, 0], 4),
    ...rep([0, 0, 255], 3),
    ...rep([128, 128, 128], 2),
    [240, 120, 20]
  )
)
const GREY_PIXELS = new Uint8ClampedArray(px(...rep([128, 128, 128], 4)))
const EXPECTED = toImagePalette(extractColors(PIXELS))
const EXPECTED_HUE = EXPECTED[0]!.h

const titles = (wrapper: { findAll: (s: string) => { attributes: (a: string) => string | undefined }[] }, sel: string) =>
  wrapper.findAll(sel).map((el) => el.attributes('title'))

const imageFile = (type = 'image/png') => new File(['x'], 'shot.png', { type })

/** Opens the image tab and returns the wrapper already on it. */
async function mountOnImageTab() {
  const wrapper = await mountSuspended(PalettePanel)
  await wrapper.findAll('.gen .seg button')[1]!.trigger('click')
  return wrapper
}

/** `input.files` has a real setter in happy-dom, and FileList extends Array. */
async function pick(wrapper: Awaited<ReturnType<typeof mountOnImageTab>>, file: File) {
  const input = wrapper.find('.img-file')
  ;(input.element as HTMLInputElement).files = [file] as unknown as FileList
  await input.trigger('change')
}

/** `dataTransfer` needs `items`: useDropZone only fires onDrop once it validates. */
async function drop(wrapper: Awaited<ReturnType<typeof mountOnImageTab>>, file: File) {
  await wrapper.find('.imgtab').trigger('drop', {
    dataTransfer: { files: [file], items: [{ kind: 'file', type: file.type }], dropEffect: '' }
  })
  await flushPromises()
}

describe('step 1 image extraction', () => {
  beforeEach(() => {
    useWizardStore().$reset()
    decode.mockReset()
  })

  it('the image tab starts as an empty dashed drop zone', async () => {
    const wrapper = await mountOnImageTab()

    expect(wrapper.find('.imgtab').classes()).toContain('drop')
    expect(wrapper.find('.img-file').attributes('accept')).toBe('image/*')
    expect(wrapper.find('.img-thumb').exists()).toBe(false)
    expect(wrapper.find('.img-error').exists()).toBe(false)
    expect(wrapper.findAll('.img-swatch')).toHaveLength(0)
  })

  it('picking a file walks empty → busy → swatches and seeds the whole palette', async () => {
    // Manually resolved promise: an already-resolved mock races Vue's scheduler
    // and the `busy` state would be unobservable.
    let release!: (v: Uint8ClampedArray) => void
    decode.mockReturnValue(new Promise<Uint8ClampedArray>((r) => (release = r)))

    const wrapper = await mountOnImageTab()
    const wizard = useWizardStore()
    await pick(wrapper, imageFile())

    expect(wrapper.find('.img-busy').exists()).toBe(true)
    expect(wrapper.findAll('.img-swatch')).toHaveLength(0)
    expect(wizard.baseHue).toBe(305)

    release(PIXELS)
    await flushPromises()

    expect(titles(wrapper, '.img-swatch')).toEqual(EXPECTED.map((s) => s.css))
    // Exactly the project's trio, in role order.
    expect(wrapper.findAll('.img-swatch').map((s) => s.attributes('data-role'))).toEqual([
      'primary',
      'accent',
      'accent-2'
    ])
    expect(wizard.baseHue).toBe(EXPECTED_HUE)
    expect(wizard.baseHue).not.toBe(305)
    // The PRIMARY is what seeds the base, so only it starts marked.
    expect(wrapper.findAll('.img-swatch').map((s) => s.classes('on'))).toEqual([
      true,
      false,
      false
    ])
    expect(wrapper.find('.imgtab').classes()).not.toContain('drop')
    expect(wrapper.find('.img-thumb').exists()).toBe(true)
    expect(wrapper.find('.img-busy').exists()).toBe(false)

    // The end-to-end proof: the whole scale re-derived from the image's hue.
    expect(titles(wrapper, '.scale .chip')).toEqual(buildScale(EXPECTED_HUE).map((s) => s.css))

    // "Replace image" returns to the empty state but does NOT revert the applied hue.
    await wrapper.find('.img-clear').trigger('click')
    expect(wrapper.find('.imgtab').classes()).toContain('drop')
    expect(wrapper.findAll('.img-swatch')).toHaveLength(0)
    expect(wizard.baseHue).toBe(EXPECTED_HUE)
  })

  it('dropping an image seeds it too, and clicking another swatch re-applies that hue', async () => {
    decode.mockResolvedValue(PIXELS)
    const wrapper = await mountOnImageTab()
    const wizard = useWizardStore()

    await drop(wrapper, imageFile('image/jpeg'))

    const swatches = wrapper.findAll('.img-swatch')
    expect(swatches).toHaveLength(EXPECTED.length)
    expect(wizard.baseHue).toBe(EXPECTED_HUE)

    // `accent-2`, which is never the automatic winner.
    const last = EXPECTED.length - 1
    const lastHue = EXPECTED[last]!.h
    await swatches[last]!.trigger('click')

    expect(wizard.baseHue).toBe(lastHue)
    const marked = wrapper.findAll('.img-swatch').map((s) => s.classes('on'))
    expect(marked.filter(Boolean)).toHaveLength(1)
    expect(marked[last]).toBe(true)
    expect(titles(wrapper, '.scale .chip')).toEqual(buildScale(lastHue).map((s) => s.css))
  })

  it('non-image, undecodable and colorless images never touch the store', async () => {
    const wrapper = await mountOnImageTab()
    const wizard = useWizardStore()

    // 1. a non-image file — never even reaches the decode.
    await drop(wrapper, new File(['x'], 'notes.txt', { type: 'text/plain' }))
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('type')
    expect(decode).not.toHaveBeenCalled()
    expect(wizard.baseHue).toBe(305)
    expect(wrapper.find('.imgtab').classes()).toContain('drop')

    // 2. an undecodable image.
    decode.mockRejectedValueOnce(new Error('boom'))
    await pick(wrapper, imageFile())
    await flushPromises()
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('decode')
    expect(wizard.baseHue).toBe(305)

    // 3. a colorless image — runs the REAL extractor and proves the achromatic-hue guard.
    decode.mockResolvedValueOnce(GREY_PIXELS)
    await pick(wrapper, imageFile())
    await flushPromises()
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('gray')
    expect(wizard.baseHue).toBe(305)
    expect(wrapper.find('.imgtab').classes()).toContain('drop')
    expect(wrapper.findAll('.img-swatch')).toHaveLength(0)
  })
})
