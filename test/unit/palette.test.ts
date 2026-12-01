import { describe, expect, it } from 'vitest'
import { inGamut, parse, wcagContrast } from 'culori'
import { buildScale, buildPalette, buildContrast, type HarmonyScheme } from '../../app/utils/palette'

const rgbInGamut = inGamut('rgb')
const displayable = (css: string) => rgbInGamut(parse(css)!)

describe('buildScale', () => {
  it('returns the 11 fixed steps in order', () => {
    const scale = buildScale(305)
    expect(scale.map(s => s.step)).toEqual([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950])
  })

  it('has strictly descending lightness', () => {
    const ls = buildScale(200).map(s => s.l)
    for (let i = 1; i < ls.length; i++) expect(ls[i]!).toBeLessThan(ls[i - 1]!)
  })

  it('produces only sRGB-displayable colors for a hard-to-fit hue', () => {
    // Blue around 250° is the classic OKLCH out-of-gamut offender.
    for (const stop of buildScale(250)) expect(displayable(stop.css)).toBe(true)
  })

  it('normalizes out-of-range hue', () => {
    expect(buildScale(-55)).toEqual(buildScale(305))
    expect(buildScale(420)).toEqual(buildScale(60))
  })

  it('is deterministic', () => {
    expect(buildScale(120)).toEqual(buildScale(120))
  })
})

describe('buildPalette', () => {
  const hues = (scheme: HarmonyScheme, base: number) => buildPalette(base, scheme).colors.map(c => c.hue)

  it('returns exactly 3 roles', () => {
    const p = buildPalette(305, 'triadic')
    expect(p.colors.map(c => c.role)).toEqual(['primary', 'accent', 'accent-2'])
  })

  it('applies the correct hue offsets per scheme', () => {
    expect(hues('analogous', 100)).toEqual([100, 70, 130])
    expect(hues('triadic', 100)).toEqual([100, 220, 340])
    expect(hues('split-complementary', 100)).toEqual([100, 250, 310])
  })

  it('wraps hues past 360', () => {
    expect(hues('triadic', 350)).toEqual([350, 110, 230])
    expect(hues('analogous', 10)).toEqual([10, 340, 40])
  })

  it('produces displayable colors', () => {
    for (const scheme of ['analogous', 'triadic', 'split-complementary'] as HarmonyScheme[])
      for (const c of buildPalette(250, scheme).colors) expect(displayable(c.css)).toBe(true)
  })
})

describe('buildContrast', () => {
  it('returns the three named rows and picks the higher-contrast foreground', () => {
    const ink = 'oklch(0.22 0.03 285)'
    const rows = buildContrast(305)
    expect(rows.map(r => r.nameKey)).toEqual(['text', 'large', 'ui'])
    for (const r of rows) {
      expect(['#fff', ink]).toContain(r.fg)
      expect(r.ratio).toBeGreaterThan(1)
      // The chosen fg must be at least as readable as the alternative.
      const other = r.fg === '#fff' ? ink : '#fff'
      expect(wcagContrast(r.bg, r.fg)).toBeGreaterThanOrEqual(wcagContrast(r.bg, other))
    }
  })

  it('grades each row consistently with its WCAG threshold', () => {
    const thresholds = { text: [7, 4.5], large: [4.5, 3], ui: [3, 3] } as const
    for (const hue of [0, 95, 200, 250, 305]) {
      for (const row of buildContrast(hue)) {
        const [aaa, aa] = thresholds[row.nameKey as keyof typeof thresholds]
        const expected =
          row.nameKey === 'ui'
            ? row.ratio >= aa
              ? 'AA'
              : 'fail'
            : row.ratio >= aaa
              ? 'AAA'
              : row.ratio >= aa
                ? 'AA'
                : 'fail'
        expect(row.grade).toBe(expected)
      }
    }
  })

  it('is deterministic', () => {
    expect(buildContrast(200)).toEqual(buildContrast(200))
  })
})
