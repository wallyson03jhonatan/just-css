/**
 * buildScale — gera uma escala OKLCH 50–950 a partir de um hue.
 *
 * ⚠️ MOCK VISUAL (Sprint 0): usa tabelas fixas de Lightness/Chroma,
 * porta do POC. O Sprint 1 substitui por um algoritmo perceptualmente
 * uniforme com validação de contraste WCAG.
 */
export interface ScaleStop {
  step: number
  css: string
  l: number
  c: number
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const LS = [0.97, 0.93, 0.86, 0.77, 0.68, 0.6, 0.52, 0.44, 0.36, 0.28, 0.2]
const CS = [0.03, 0.06, 0.1, 0.14, 0.17, 0.19, 0.18, 0.16, 0.13, 0.1, 0.07]

export function buildScale(hue: number): ScaleStop[] {
  return STEPS.map((step, i) => ({
    step,
    l: LS[i]!,
    c: CS[i]!,
    css: `oklch(${LS[i]} ${CS[i]} ${hue})`
  }))
}

/** Nota de contraste mock (Sprint 1 calcula via APCA/WCAG real). */
export type ContrastGrade = 'AAA' | 'AA' | 'fail'

export interface ContrastRow {
  nameKey: string
  bg: string
  fg: string
  ratio: number
  grade: ContrastGrade
}

export function mockContrast(hue: number): ContrastRow[] {
  return [
    { nameKey: 'text', bg: `oklch(0.6 0.19 ${hue})`, fg: '#fff', ratio: 7.4, grade: 'AAA' },
    { nameKey: 'large', bg: `oklch(0.68 0.17 ${hue})`, fg: '#fff', ratio: 5.1, grade: 'AA' },
    { nameKey: 'ui', bg: `oklch(0.52 0.18 ${hue})`, fg: '#fff', ratio: 3.2, grade: 'AA' }
  ]
}
