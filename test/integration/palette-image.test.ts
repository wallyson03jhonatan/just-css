import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PalettePanel from '~/components/dashboard/step1/PalettePanel.vue'
import { extractColors, toImagePalette } from '~/utils/extract'
import { buildScale } from '~/utils/palette'

const { decode } = vi.hoisted(() => ({ decode: vi.fn() }))
mockNuxtImport('decodeImagePixels', () => decode)

URL.createObjectURL = () => 'blob:jc-test'
URL.revokeObjectURL = () => {}

type Rgba = [number, number, number, number?]
const px = (...cols: Rgba[]) => cols.flatMap(([r, g, b, a = 255]) => [r, g, b, a])
const rep = (v: Rgba, n: number): Rgba[] => Array(n).fill(v) as Rgba[]

const PIXELS = new Uint8ClampedArray(
  px(
    ...rep([255, 0, 0], 5),
    ...rep([0, 255, 0], 4),
    ...rep([0, 0, 255], 3),
    ...rep([128, 128, 128], 2),
    [240, 120, 20],
  ),
)
const GREY_PIXELS = new Uint8ClampedArray(px(...rep([128, 128, 128], 4)))
const BLUE_PIXELS = new Uint8ClampedArray(px(...rep([0, 0, 255], 5), ...rep([255, 0, 0], 2)))
const EXPECTED = toImagePalette(extractColors(PIXELS))
const EXPECTED_HUE = EXPECTED[0]!.h
const BLUE_PRIMARY = toImagePalette(extractColors(BLUE_PIXELS))[0]!
const BLUE_HUE = BLUE_PRIMARY.h

const titles = (
  wrapper: { findAll: (s: string) => { attributes: (a: string) => string | undefined }[] },
  sel: string,
) => wrapper.findAll(sel).map(el => el.attributes('title'))

const imageFile = (type = 'image/png') => new File(['x'], 'shot.png', { type })

async function mountOnImageTab() {
  const wrapper = await mountSuspended(PalettePanel)
  await wrapper.findAll('.gen .seg button')[1]!.trigger('click')
  return wrapper
}

async function pick(wrapper: Awaited<ReturnType<typeof mountOnImageTab>>, file: File) {
  const input = wrapper.find('.img-file')
  ;(input.element as HTMLInputElement).files = [file] as unknown as FileList
  await input.trigger('change')
}

async function drop(wrapper: Awaited<ReturnType<typeof mountOnImageTab>>, file: File) {
  await wrapper.find('.imgtab').trigger('drop', {
    dataTransfer: { files: [file], items: [{ kind: 'file', type: file.type }], dropEffect: '' },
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
    let release!: (v: Uint8ClampedArray) => void
    decode.mockReturnValue(new Promise<Uint8ClampedArray>(r => (release = r)))

    const wrapper = await mountOnImageTab()
    const wizard = useWizardStore()
    await pick(wrapper, imageFile())

    expect(wrapper.find('.img-busy').exists()).toBe(true)
    expect(wrapper.findAll('.img-swatch')).toHaveLength(0)
    expect(wizard.baseHue).toBe(305)

    release(PIXELS)
    await flushPromises()

    expect(titles(wrapper, '.img-swatch')).toEqual(EXPECTED.map(s => s.css))
    expect(wrapper.findAll('.img-swatch').map(s => s.attributes('data-role'))).toEqual([
      'primary',
      'accent',
      'accent-2',
    ])
    expect(wizard.baseHue).toBe(EXPECTED_HUE)
    expect(wizard.baseHue).not.toBe(305)
    expect(wrapper.findAll('.img-swatch').map(s => s.classes('on'))).toEqual([true, false, false])
    expect(wrapper.find('.imgtab').classes()).not.toContain('drop')
    expect(wrapper.find('.img-thumb').exists()).toBe(true)
    expect(wrapper.find('.img-busy').exists()).toBe(false)

    expect(titles(wrapper, '.scale .chip')).toEqual(buildScale(EXPECTED_HUE).map(s => s.css))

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

    const last = EXPECTED.length - 1
    const lastHue = EXPECTED[last]!.h
    await swatches[last]!.trigger('click')

    expect(wizard.baseHue).toBe(lastHue)
    const marked = wrapper.findAll('.img-swatch').map(s => s.classes('on'))
    expect(marked.filter(Boolean)).toHaveLength(1)
    expect(marked[last]).toBe(true)
    expect(titles(wrapper, '.scale .chip')).toEqual(buildScale(lastHue).map(s => s.css))
  })

  it('non-image, undecodable and colorless images never touch the store', async () => {
    const wrapper = await mountOnImageTab()
    const wizard = useWizardStore()

    await drop(wrapper, new File(['x'], 'notes.txt', { type: 'text/plain' }))
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('type')
    expect(decode).not.toHaveBeenCalled()
    expect(wizard.baseHue).toBe(305)
    expect(wrapper.find('.imgtab').classes()).toContain('drop')

    decode.mockRejectedValueOnce(new Error('boom'))
    await pick(wrapper, imageFile())
    await flushPromises()
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('decode')
    expect(wizard.baseHue).toBe(305)

    decode.mockResolvedValueOnce(GREY_PIXELS)
    await pick(wrapper, imageFile())
    await flushPromises()
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('gray')
    expect(wizard.baseHue).toBe(305)
    expect(wrapper.find('.imgtab').classes()).toContain('drop')
    expect(wrapper.findAll('.img-swatch')).toHaveLength(0)
  })

  it('a slower earlier image never overwrites the one picked after it', async () => {
    let releaseFirst!: (v: Uint8ClampedArray) => void
    decode.mockReturnValueOnce(new Promise<Uint8ClampedArray>(r => (releaseFirst = r)))
    decode.mockResolvedValueOnce(BLUE_PIXELS)
    const wrapper = await mountOnImageTab()
    const wizard = useWizardStore()

    expect(BLUE_HUE).not.toBe(EXPECTED_HUE)
    await pick(wrapper, imageFile())
    await pick(wrapper, imageFile())
    await flushPromises()
    expect(wizard.baseHue).toBe(BLUE_HUE)
    expect(wrapper.find('.img-busy').exists()).toBe(false)

    releaseFirst(PIXELS)
    await flushPromises()
    expect(wizard.baseHue).toBe(BLUE_HUE)
    expect(wrapper.find('.img-swatch').attributes('title')).toBe(BLUE_PRIMARY.css)
  })

  it('a failed drop on a loaded image still reports the error and keeps the swatches', async () => {
    decode.mockResolvedValue(PIXELS)
    const wrapper = await mountOnImageTab()
    await drop(wrapper, imageFile())
    expect(wrapper.findAll('.img-swatch')).toHaveLength(EXPECTED.length)

    await drop(wrapper, new File(['x'], 'notes.txt', { type: 'text/plain' }))
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('type')
    expect(wrapper.findAll('.img-swatch')).toHaveLength(EXPECTED.length)
    expect(useWizardStore().baseHue).toBe(EXPECTED_HUE)
  })

  it('the file input is reset after each pick, so the same file can be picked again', async () => {
    decode.mockRejectedValueOnce(new Error('boom'))
    const wrapper = await mountOnImageTab()

    await pick(wrapper, imageFile())
    await flushPromises()
    expect(wrapper.find('.img-error').attributes('data-err')).toBe('decode')
    expect((wrapper.find('.img-file').element as HTMLInputElement).value).toBe('')
  })

  it('clicking an image swatch flags that swatch as copied, not the harmony card', async () => {
    decode.mockResolvedValue(PIXELS)
    const wrapper = await mountOnImageTab()
    await drop(wrapper, imageFile())

    await wrapper.findAll('.img-swatch')[2]!.trigger('click')
    await flushPromises()

    expect(wrapper.findAll('.img-swatch').map(s => s.find('.ok').exists())).toEqual([false, false, true])
    expect(wrapper.find('.hcolor .ok').exists()).toBe(false)
  })
})
