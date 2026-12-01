import { clampChroma, wcagContrast } from 'culori'

export interface ScaleStop {
  step: number
  l: number
  c: number
  h: number
  css: string
}

export type HarmonyScheme = 'analogous' | 'triadic' | 'split-complementary'

export interface PaletteColor {
  role: string
  hue: number
  css: string
}

export interface Palette {
  scheme: HarmonyScheme
  colors: PaletteColor[]
}

export interface Preset {
  name: string
  hue: number
  scheme: HarmonyScheme
}

export type ContrastGrade = 'AAA' | 'AA' | 'fail'

export interface ContrastRow {
  nameKey: string
  bg: string
  fg: string
  ratio: number
  grade: ContrastGrade
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const LS = [0.97, 0.93, 0.86, 0.77, 0.68, 0.6, 0.52, 0.44, 0.36, 0.28, 0.2]
const CS = [0.03, 0.06, 0.1, 0.14, 0.17, 0.19, 0.18, 0.16, 0.13, 0.1, 0.07]

const BASE_L = 0.6
const BASE_C = 0.19

const SCHEME_OFFSETS: Record<HarmonyScheme, [number, number, number]> = {
  'analogous': [0, -30, 30],
  'triadic': [0, 120, 240],
  'split-complementary': [0, 150, 210],
}

export const ROLES = ['primary', 'accent', 'accent-2']

export const normHue = (h: number): number => ((h % 360) + 360) % 360
const round = (n: number, d: number): number => Math.round(n * 10 ** d) / 10 ** d
const floor = (n: number, d: number): number => Math.floor(n * 10 ** d) / 10 ** d

function gamutChroma(l: number, c: number, h: number): number {
  const clamped = clampChroma({ mode: 'oklch', l, c, h }, 'oklch', 'rgb')
  return floor(clamped.c ?? 0, 3)
}

export function oklchCss(l: number, c: number, h: number): string {
  return `oklch(${round(l, 3)} ${c} ${round(h, 1)})`
}

export function buildScale(hue: number): ScaleStop[] {
  const h = normHue(hue)
  return STEPS.map((step, i) => {
    const l = LS[i]!
    const c = gamutChroma(l, CS[i]!, h)
    return { step, l, c, h, css: oklchCss(l, c, h) }
  })
}

export function buildPalette(hue: number, scheme: HarmonyScheme): Palette {
  const base = normHue(hue)
  const colors = SCHEME_OFFSETS[scheme].map((offset, i) => {
    const h = normHue(base + offset)
    const c = gamutChroma(BASE_L, BASE_C, h)
    return { role: ROLES[i]!, hue: h, css: oklchCss(BASE_L, c, h) }
  })
  return { scheme, colors }
}

function grade(ratio: number, kind: 'text' | 'large' | 'ui'): ContrastGrade {
  if (kind === 'text') return ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'fail'
  if (kind === 'large') return ratio >= 4.5 ? 'AAA' : ratio >= 3 ? 'AA' : 'fail'
  return ratio >= 3 ? 'AA' : 'fail'
}

const CONTRAST_ROWS: { nameKey: string; l: number; kind: 'text' | 'large' | 'ui' }[] = [
  { nameKey: 'text', l: 0.6, kind: 'text' },
  { nameKey: 'large', l: 0.68, kind: 'large' },
  { nameKey: 'ui', l: 0.52, kind: 'ui' },
]

const FGS = ['#fff', 'oklch(0.22 0.03 285)']

export function buildContrast(hue: number): ContrastRow[] {
  const h = normHue(hue)
  return CONTRAST_ROWS.map(({ nameKey, l, kind }) => {
    const bg = oklchCss(l, gamutChroma(l, BASE_C, h), h)
    let fg = FGS[0]!
    let ratio = wcagContrast(bg, fg)
    for (let i = 1; i < FGS.length; i++) {
      const r = wcagContrast(bg, FGS[i]!)
      if (r > ratio) {
        ratio = r
        fg = FGS[i]!
      }
    }
    return { nameKey, bg, fg, ratio: round(ratio, 2), grade: grade(ratio, kind) }
  })
}
