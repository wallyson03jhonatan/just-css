import { describe, expect, it } from 'vitest'
import { converter, parse } from 'culori'
import { extractColors, toImagePalette } from '../../app/utils/extract'

const toOklch = converter('oklch')
const toRgb = converter('rgb')

type Rgba = [number, number, number, number?]
const px = (...cols: Rgba[]) => cols.flatMap(([r, g, b, a = 255]) => [r, g, b, a])
const rep = (v: Rgba, n: number): Rgba[] => Array(n).fill(v) as Rgba[]

// Hues of the sRGB primaries, checked against culori 4.0.2 in this repo. Green
// lands on the rounding boundary (142.4954): rounding in two steps would give 143.
const RED: Rgba = [255, 0, 0] //   oklch(0.628 0.258 29)
const GREEN: Rgba = [0, 255, 0] // oklch(0.866 0.295 142)
const BLUE: Rgba = [0, 0, 255] //  oklch(0.452 0.313 264)
const GRAY: Rgba = [128, 128, 128]
const WALL: Rgba = [201, 196, 188]
const LOGO: Rgba = [240, 120, 20]

describe('extractColors', () => {
  it('returns one cluster per distinct color, ordered by population', () => {
    const out = extractColors(px(...rep(RED, 4), ...rep(GREEN, 2), BLUE))
    expect(out.map((c) => c.h)).toEqual([29, 142, 264])
    expect(out.map((c) => c.weight)).toEqual([0.571, 0.286, 0.143])
  })

  it('splits a two-color image evenly and emits palette-compatible oklch strings', () => {
    const out = extractColors(px(RED, RED, BLUE, BLUE))
    expect(out.map((c) => c.css)).toEqual(['oklch(0.628 0.258 29)', 'oklch(0.452 0.313 264)'])
    expect(out.map((c) => c.weight)).toEqual([0.5, 0.5])
  })

  it('defaults to the project trio of 3 colors', () => {
    const fiveColors = px(...rep(RED, 5), ...rep(GREEN, 4), ...rep(BLUE, 3), ...rep(GRAY, 2), LOGO)
    expect(extractColors(fiveColors)).toHaveLength(3)
  })

  it('caps the cluster count at the number of distinct colors', () => {
    expect(extractColors(px(RED, RED, BLUE, BLUE), { k: 5 })).toHaveLength(2)
    expect(extractColors(px(RED), { k: 5 })).toEqual([
      { l: 0.628, c: 0.258, h: 29, css: 'oklch(0.628 0.258 29)', weight: 1 }
    ])
  })

  it('merges colors when k is below the distinct-color count', () => {
    expect(extractColors(px(RED, BLUE), { k: 1 })).toEqual([
      { l: 0.539, c: 0.133, h: 316, css: 'oklch(0.539 0.133 316)', weight: 1 }
    ])
  })

  it('skips pixels below the alpha threshold', () => {
    expect(extractColors(px([255, 0, 0, 255], [0, 0, 255, 0]))).toEqual([
      { l: 0.628, c: 0.258, h: 29, css: 'oklch(0.628 0.258 29)', weight: 1 }
    ])
    expect(extractColors(px([255, 0, 0, 8]))).toHaveLength(1)
    expect(extractColors(px([255, 0, 0, 7]))).toEqual([])
  })

  it('returns an empty array when no pixel is usable', () => {
    expect(extractColors(px([255, 0, 0, 0], [0, 0, 255, 0]))).toEqual([])
    expect(extractColors([])).toEqual([])
    expect(extractColors([255, 0, 0])).toEqual([]) // truncated pixel
  })

  it('honours the stride option', () => {
    const out = extractColors(px(RED, BLUE, RED, BLUE), { stride: 2 })
    expect(out).toHaveLength(1)
    expect(out[0]!.h).toBe(29)
    expect(out[0]!.weight).toBe(1)
  })

  it('keeps l, c and h consistent with the css string', () => {
    // Do not reuse the `displayable()` helper from palette.test.ts here: culori's
    // inGamut is epsilon-free and rejects even the sRGB primaries' round-trip.
    for (const col of extractColors(px(...rep(RED, 3), ...rep(GREEN, 2), GRAY))) {
      const back = toOklch(parse(col.css)!)
      expect([back.l, back.c, back.h ?? 0]).toEqual([col.l, col.c, col.h])
    }
  })

  it('emits only colors that survive the 8-bit sRGB quantization', () => {
    for (const col of extractColors(px(RED, GREEN, BLUE, GRAY, LOGO, WALL))) {
      const rgb = toRgb(parse(col.css)!)
      for (const ch of [rgb.r, rgb.g, rgb.b]) {
        expect(ch).toBeGreaterThan(-0.01)
        expect(ch).toBeLessThan(1.01)
      }
    }
  })

  it('is deterministic', () => {
    const gradient = Array.from({ length: 16 }, (_, i) => [16 * i, 0, 255 - 16 * i] as Rgba)
    const data = px(...gradient, ...rep(LOGO, 5), ...rep(WALL, 9))
    expect(extractColors(data)).toEqual(extractColors(data))
  })

  it('accepts a Uint8ClampedArray', () => {
    const plain = px(RED, RED, BLUE, BLUE)
    expect(extractColors(new Uint8ClampedArray(plain))).toEqual(extractColors(plain))
  })
})

describe('toImagePalette', () => {
  it('labels the trio primary / accent / accent-2 in that order', () => {
    const out = toImagePalette(extractColors(px(...rep(RED, 5), ...rep(GREEN, 4), ...rep(BLUE, 3))))
    expect(out.map((c) => c.role)).toEqual(['primary', 'accent', 'accent-2'])
  })

  it('makes the weight × chroma winner primary even when it is not the most populous', () => {
    const out = toImagePalette(extractColors(px(...rep(WALL, 12), ...rep(LOGO, 4))))
    // The wall dominates by population (0.75), but its chroma is 0.012 vs 0.175.
    expect(out[0]!.role).toBe('primary')
    expect(out[0]!.h).toBe(52)
    expect(out[0]!.weight).toBe(0.25)
    expect(out[1]!.role).toBe('accent')
    expect(out[1]!.h).toBe(80)
  })

  it('returns an empty palette when every cluster is achromatic', () => {
    expect(toImagePalette(extractColors(px(...rep(GRAY, 3), ...rep([30, 30, 30], 2))))).toEqual([])
    expect(toImagePalette([])).toEqual([])
  })

  it('assigns only as many roles as there are colors, without padding', () => {
    const out = toImagePalette(extractColors(px(RED, RED, BLUE, BLUE)))
    expect(out.map((c) => c.role)).toEqual(['primary', 'accent'])
  })

  it('keeps achromatic clusters in the list as accents', () => {
    const out = toImagePalette(extractColors(px(...rep(GRAY, 6), ...rep(LOGO, 2))))
    expect(out.map((c) => c.role)).toEqual(['primary', 'accent'])
    expect(out[0]!.h).toBe(52)
    expect(out[1]!.c).toBe(0)
  })
})
