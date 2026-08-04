import { beforeEach, describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import PalettePanel from '~/components/dashboard/step1/PalettePanel.vue'
import { buildContrast, buildPalette, buildScale } from '~/utils/palette'

// The swatches carry the color in both `style` and `title`. We assert on title:
// it is a raw attribute, immune to happy-dom's CSS normalization.
const titles = (wrapper: { findAll: (s: string) => { attributes: (a: string) => string | undefined }[] }, sel: string) =>
  wrapper.findAll(sel).map((el) => el.attributes('title'))

describe('step 1 palette panel', () => {
  beforeEach(() => {
    useWizardStore().$reset()
  })

  it('renders the full scale, harmony and contrast for the default hue', async () => {
    const wrapper = await mountSuspended(PalettePanel)
    const wizard = useWizardStore()

    expect(wizard.baseHue).toBe(305)
    expect(titles(wrapper, '.scale .chip')).toEqual(buildScale(305).map((s) => s.css))
    expect(titles(wrapper, '.harmony .hcolor')).toEqual(
      buildPalette(305, 'analogous').colors.map((c) => c.css)
    )
    expect(wrapper.findAll('.contrast .crow')).toHaveLength(3)
  })

  it('changing the hue re-derives scale, tokens and contrast', async () => {
    const wrapper = await mountSuspended(PalettePanel)
    const before = titles(wrapper, '.scale .chip')

    await wrapper.find('input[aria-label="hue"]').setValue(120)

    expect(useWizardStore().baseHue).toBe(120)
    expect(wrapper.find('.hueval').text()).toBe('hue 120°')

    const after = titles(wrapper, '.scale .chip')
    expect(after).toEqual(buildScale(120).map((s) => s.css))
    expect(after).not.toEqual(before)

    const tokens = wrapper.find('.tokens').text()
    expect(tokens).toContain(`--primary-500: ${buildScale(120)[5]!.css};`)
    expect(tokens).toContain(`--accent: ${useWizardStore().accent};`)

    const rows = wrapper.findAll('.contrast .crow')
    buildContrast(120).forEach((expected, i) => {
      expect(rows[i]!.find('.cratio').text()).toBe(`${expected.ratio}:1`)
      expect(rows[i]!.find('.cgrade').classes()).toContain(expected.grade)
    })
  })

  it('each harmony scheme yields its own trio', async () => {
    const wrapper = await mountSuspended(PalettePanel)
    const buttons = wrapper.findAll('.schemeseg button')
    const schemes = ['analogous', 'triadic', 'split-complementary'] as const

    expect(buttons).toHaveLength(3)

    const seen = new Set<string>()
    for (const [i, scheme] of schemes.entries()) {
      await buttons[i]!.trigger('click')

      expect(useWizardStore().scheme).toBe(scheme)
      expect(buttons.map((b) => b.attributes('aria-pressed'))).toEqual(
        schemes.map((_, j) => String(j === i))
      )

      const trio = titles(wrapper, '.harmony .hcolor')
      expect(trio).toEqual(buildPalette(305, scheme).colors.map((c) => c.css))
      seen.add(trio.join('|'))
    }

    expect(seen.size).toBe(3)
  })

  it('switches generator tabs and applies a preset (hue + scheme at once)', async () => {
    const wrapper = await mountSuspended(PalettePanel)
    const wizard = useWizardStore()
    const tabs = wrapper.findAll('.gen .seg button')

    await tabs[1]!.trigger('click')
    expect(wrapper.find('.gen-body').classes()).toContain('drop')
    expect(wrapper.find('input[aria-label="hue"]').exists()).toBe(false)

    await tabs[2]!.trigger('click')
    const presets = wrapper.findAll('.presets .preset')
    expect(presets.length).toBeGreaterThan(1)
    // The default (305/analogous) is exactly the "Grape" preset — `.on` starts there.
    expect(presets.map((p) => p.classes('on'))).toEqual([true, ...presets.slice(1).map(() => false)])

    // "Ocean": changes hue AND scheme at once.
    await presets[3]!.trigger('click')
    expect(wizard.baseHue).toBe(250)
    expect(wizard.scheme).toBe('split-complementary')
    const marked = wrapper.findAll('.presets .preset').map((p) => p.classes('on'))
    expect(marked.filter(Boolean)).toHaveLength(1)
    expect(marked[3]).toBe(true)

    await tabs[0]!.trigger('click')
    expect(wrapper.find('.hueval').text()).toBe('hue 250°')
    expect(titles(wrapper, '.harmony .hcolor')).toEqual(
      buildPalette(250, 'split-complementary').colors.map((c) => c.css)
    )
  })
})
