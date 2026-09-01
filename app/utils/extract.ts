import { converter } from 'culori'
import { ROLES, normHue, oklchCss } from './palette'

// No DOM deps (node-testable), no RNG: farthest-point init, Map insertion order, stable sort keep output deterministic.

export interface ExtractedColor {
  l: number
  c: number
  h: number
  css: string
  /** Share of usable pixels. Sums to ~1, not exactly 1, because of rounding. */
  weight: number
}

/** Superset of `PaletteColor`: same role vocabulary as the rest of the project. */
export interface ImageColor extends ExtractedColor {
  role: string
}

export interface ExtractOptions {
  k?: number
  /** The real downsample happens on the canvas; this is only a second guard. */
  stride?: number
  alphaMin?: number
}

const DEFAULT_K = 3
const MAX_ITER = 20
// OKLab units. The JND sits near 0.02, so this is ~200× below visible.
const EPS = 1e-4
// Below this, 8-bit quantization turns the hue into pure noise.
const MIN_CHROMA = 0.03

const toOklab = converter('oklab')
const toOklch = converter('oklch')
const toRgb = converter('rgb')

const sq = (n: number): number => n * n
const round = (n: number, d: number): number => Math.round(n * 10 ** d) / 10 ** d
const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n)

// Groups pixels into up to `k` dominant colors by population; never throws — bad input just returns `[]`.
export function extractColors(data: ArrayLike<number>, options: ExtractOptions = {}): ExtractedColor[] {
  const stride = Math.max(1, Math.trunc(options.stride ?? 1))
  const alphaMin = options.alphaMin ?? 8

  // Dedup gives the k>distinct guard for free; alphaMin=8 not 128 since getImageData isn't premultiplied.
  const hist = new Map<number, number>()
  const step = 4 * stride
  for (let i = 0; i + 3 < data.length; i += step) {
    if (data[i + 3]! < alphaMin) continue
    const key = (data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!
    hist.set(key, (hist.get(key) ?? 0) + 1)
  }
  const n = hist.size
  if (n === 0) return []

  // OKLab distance is ΔE-OK, uniform at any lightness — Euclidean RGB over-weights green, separates darks badly.
  const L = new Float64Array(n)
  const A = new Float64Array(n)
  const B = new Float64Array(n)
  const W = new Float64Array(n)
  let total = 0
  let idx = 0
  for (const [key, count] of hist) {
    const lab = toOklab({
      mode: 'rgb',
      r: ((key >> 16) & 255) / 255,
      g: ((key >> 8) & 255) / 255,
      b: (key & 255) / 255,
    })
    L[idx] = lab.l
    A[idx] = lab.a
    B[idx] = lab.b
    W[idx] = count
    total += count
    idx++
  }

  // Weighted-argmax k-means++ is deterministic; `w * d²` resists a stray hot-pink pixel tripping Gonzalez.
  const kk = Math.max(1, Math.min(Math.trunc(options.k ?? DEFAULT_K), n))
  let first = 0
  for (let j = 1; j < n; j++) if (W[j]! > W[first]!) first = j
  const seeds = [first]
  const d2 = new Float64Array(n).fill(Infinity)
  while (seeds.length < kk) {
    const s = seeds[seeds.length - 1]!
    let bestIdx = -1
    let bestScore = -1
    for (let j = 0; j < n; j++) {
      const d = sq(L[j]! - L[s]!) + sq(A[j]! - A[s]!) + sq(B[j]! - B[s]!)
      if (d < d2[j]!) d2[j] = d
      const score = W[j]! * d2[j]!
      if (score > bestScore) {
        bestScore = score
        bestIdx = j
      }
    }
    // score 0 ⇒ every point is already a centroid: the distinct colors ran out.
    if (bestIdx < 0 || bestScore <= 0) break
    seeds.push(bestIdx)
  }

  const m = seeds.length
  const cl = new Float64Array(m)
  const ca = new Float64Array(m)
  const cb = new Float64Array(m)
  for (let q = 0; q < m; q++) {
    const s = seeds[q]!
    cl[q] = L[s]!
    ca[q] = A[s]!
    cb[q] = B[s]!
  }

  // Weighted Lloyd = clustering raw pixels; `x[i]=x[i]!+…` not `+=` since noUncheckedIndexedAccess.
  const owner = new Int32Array(n)
  const sw = new Float64Array(m)
  const sl = new Float64Array(m)
  const sa = new Float64Array(m)
  const sb = new Float64Array(m)

  const assign = (): void => {
    sw.fill(0)
    for (let j = 0; j < n; j++) {
      let best = 0
      let bestD = Infinity
      for (let q = 0; q < m; q++) {
        const d = sq(L[j]! - cl[q]!) + sq(A[j]! - ca[q]!) + sq(B[j]! - cb[q]!)
        // Strict `<` ⇒ a tie stays with the lowest centroid index.
        if (d < bestD) {
          bestD = d
          best = q
        }
      }
      owner[j] = best
      sw[best] = sw[best]! + W[j]!
    }
  }

  for (let it = 0; it < MAX_ITER; it++) {
    assign()
    sl.fill(0)
    sa.fill(0)
    sb.fill(0)
    for (let j = 0; j < n; j++) {
      const q = owner[j]!
      const w = W[j]!
      sl[q] = sl[q]! + L[j]! * w
      sa[q] = sa[q]! + A[j]! * w
      sb[q] = sb[q]! + B[j]! * w
    }
    let moved2 = 0
    for (let q = 0; q < m; q++) {
      // Empty cluster freezes (dropped later), not respawned — honest answer when the image has fewer distinct colors.
      if (sw[q] === 0) continue
      const nl = sl[q]! / sw[q]!
      const na = sa[q]! / sw[q]!
      const nb = sb[q]! / sw[q]!
      const d = sq(nl - cl[q]!) + sq(na - ca[q]!) + sq(nb - cb[q]!)
      if (d > moved2) moved2 = d
      cl[q] = nl
      ca[q] = na
      cb[q] = nb
    }
    if (moved2 < EPS * EPS) break
  }
  // One last assign leaves the weights consistent with the final centroids.
  assign()

  // 8-bit quantization keeps l/c/h/css consistent; skip clampChroma here — it'd crush pure blue needlessly.
  const out: ExtractedColor[] = []
  for (let q = 0; q < m; q++) {
    if (sw[q] === 0) continue
    const rgb = toRgb({ mode: 'oklab', l: cl[q]!, a: ca[q]!, b: cb[q]! })
    const o = toOklch({
      mode: 'rgb',
      r: Math.round(clamp01(rgb.r) * 255) / 255,
      g: Math.round(clamp01(rgb.g) * 255) / 255,
      b: Math.round(clamp01(rgb.b) * 255) / 255,
    })
    const l = round(o.l, 3)
    const c = round(o.c, 3)
    // Round hue once from the raw value, not via round(h,1) first — two-step rounding differs (pure green: 142 vs 143).
    const h = normHue(Math.round(o.h ?? 0))
    out.push({ l, c, h, css: oklchCss(l, c, h), weight: round(sw[q]! / total, 3) })
  }
  out.sort((x, y) => y.weight - x.weight)
  return out
}

// Primary = highest weight×chroma, not most populous — skips numeric-noise hues; achromatic clusters stay as accents.
export function toImagePalette(colors: ExtractedColor[]): ImageColor[] {
  let primary = -1
  let bestScore = 0
  colors.forEach((col, i) => {
    if (col.c < MIN_CHROMA) return
    const score = col.weight * col.c
    if (score > bestScore) {
      bestScore = score
      primary = i
    }
  })
  if (primary < 0) return []

  const ordered = [colors[primary]!, ...colors.filter((_, i) => i !== primary)]
  return ordered.slice(0, ROLES.length).map((col, i) => ({ ...col, role: ROLES[i]! }))
}
