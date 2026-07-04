# Palette generation strategy (Sprint 1)

**Status: decision + design. Not yet implemented.** No code, config, or dependency changes accompany this document — it is the plan Sprint 1 builds against, replacing the Sprint 0 mocks in [app/utils/palette.ts](../app/utils/palette.ts).

## The question

From a base color the app must produce a **scale (50–950) + WCAG contrast** and a **3–5 color palette**. Two approaches were on the table:

1. Ship a JSON of ~500 curated palettes and, given the base color, show the nearest matches.
2. Generate everything at runtime with an algorithm.

## Decision

**Runtime algorithm, in OKLCH.** The 500-palette lookup is rejected.

- **Coverage** — an arbitrary base color is a continuous space (360° hue × chroma × lightness). 500 rows can only nearest-match, which is lossy and arbitrary; the algorithm serves *any* color exactly.
- **Coherence** — the scale and the contrast are already derived from the base color by computation. Sourcing the 3–5 color palette from a lookup would be inconsistent with that engine.
- **Product premise** — "pick one color → we build the rest." A lookup contradicts the pitch; generation embodies it.
- **Cost** — a 500-entry table is dead weight shipped to the client. A pure function is tiny, deterministic, unit-testable, and safe under SSG/prerender.
- **Unifies the three inputs** — typed color, image extraction, and presets all reduce to a base color that feeds one generator.

Curation is **not** discarded — it moves from JSON rows into **named harmony schemes** (parameters of the algorithm). "Options based on the base color" become generated scheme variants, not table lookups.

## Inputs → a base color

All three input modes reduce to one (or a few) base OKLCH color(s), then hit the same generator:

- **Typed** — today a hue slider (`wizard.baseHue`); extendable to a full OKLCH pick (hue + optional lightness/chroma).
- **Image** — downscale the image to a `<canvas>`, quantize the pixels (median-cut or k-means) to a dominant/representative color → base. Client-only. `@nuxt/image` is available for display, but extraction is a separate client step. *(Implementation deferred.)*
- **Presets** — the hues in [app/mock/presets.json](../app/mock/presets.json) become **seeds** (a hue, optionally a default scheme). Same generator downstream.

## Two derived outputs

### 1. Scale 50–950 (single-hue ramp)

A perceptual **Lightness ramp** plus a **chroma curve** in OKLCH, gamut-mapped to sRGB. Replaces the fixed lookup tables in `buildScale`.

The current mock arrays are the *shape* to reproduce (then compute rather than hardcode):

```
steps:  50   100  200  300  400  500  600  700  800  900  950
L:      0.97 0.93 0.86 0.77 0.68 0.60 0.52 0.44 0.36 0.28 0.20
C:      0.03 0.06 0.10 0.14 0.17 0.19 0.18 0.16 0.13 0.10 0.07
```

Notes for the real curve: Lightness descends monotonically; chroma peaks around the 400–500 mid-steps and **tapers at both extremes** (near-white and near-black can't hold high chroma); every stop is gamut-mapped (see below).

### 2. Harmony palette (3–5 colors)

Rotate the base hue by the scheme's angles, holding L/C (scheme-tuned), then gamut-map. Each resulting color is an **anchor** that the same scale function can expand into its own 50–950 ramp — so a "palette color" is really a full ramp keyed off its anchor hue.

## Harmony schemes

Hue offsets from the base, and how each reaches 3 or 5 colors:

| Scheme | Offsets from base (°) | Colors |
|---|---|---|
| Analogous | base, ±30 (→ 3) · base, ±30, ±60 (→ 5) | 3 or 5 |
| Triadic | base, +120, +240 | 3 |
| Split-complementary | base, +150, +210 | 3 |
| Complementary | base, +180 (pad with tints for a 3rd) | 2–3 |
| Tetradic / square | base, +90, +180, +270 (+ a neutral/tint for 5) | 4–5 |

Colors map to the app's semantic roles: `primary` (base), `accent`, `accent-2`, … The UI's "3 or 5 colors" is simply the chosen scheme's size; offering the schemes is how "options based on the base color" are produced at runtime.

## Contrast (real WCAG)

Replaces `mockContrast`. For a foreground/background pair: convert OKLCH → sRGB, compute WCAG relative luminance, then the ratio

```
(L_lighter + 0.05) / (L_darker + 0.05)
```

Grade the existing rows — text (AAA ≥ 7), large text (AA ≥ 4.5), UI/non-text (≥ 3:1). Use culori's `wcagContrast` / `wcagLuminance` rather than re-deriving. APCA (WCAG 3 draft) is a possible later addition, not required now.

## Color math — culori

Adopt **[culori](https://culorijs.org)** as an **app dependency**. It is OKLCH-native, tiny, and tree-shakeable. Functions expected in use:

- `oklch()` / `formatCss()` — build and serialize OKLCH values.
- `clampChroma()` / `toGamut('rgb')` — gamut mapping (below).
- `wcagContrast()` / `wcagLuminance()` — the contrast section.
- `converter('rgb')` / `converter('hsl')` — for export formats (CSS hex/rgb, Tailwind, tokens).

> **The "no JavaScript" premise is intact.** culori runs at app/build time to *compute* values. The exported design system is still hand-written CSS custom properties — no runtime JS ships in the user's output.

## Gamut handling (required, not optional)

OKLCH describes colors outside the sRGB gamut, especially at high chroma (saturated blues around hue 250, vivid magentas, etc.). Every generated color and every scale stop must be reduced into gamut by **lowering chroma while preserving Lightness and Hue** (`clampChroma(color, 'oklch', 'rgb')` / `toGamut`). Skipping this yields colors that render clipped/wrong per browser.

## Purity & determinism

The generator functions — `buildScale(base)`, `buildPalette(base, scheme)`, `contrastRows(...)` — are **pure and deterministic** (no randomness, no time, no I/O). This keeps them:

- unit-testable in the `unit` vitest project (node env), and
- safe under SSR / prerender (identical output on server and client → no hydration mismatch; see [rendering-strategy.md](rendering-strategy.md)).

## Proposed data model

Extend the current types in `app/utils/palette.ts`:

```ts
interface ScaleStop { step: number; l: number; c: number; h: number; css: string }

type HarmonyScheme =
  | 'analogous' | 'triadic' | 'split-complementary'
  | 'complementary' | 'tetradic'

interface PaletteColor { role: string; baseCss: string; scale: ScaleStop[] }
interface Palette { scheme: HarmonyScheme; colors: PaletteColor[] } // 3–5 colors

// reuse existing ContrastRow / ContrastGrade
```

## Integration points for Sprint 1 (not touched now)

- [app/utils/palette.ts](../app/utils/palette.ts) — real `buildScale` + `buildPalette` + contrast; drop the mocks.
- [app/stores/wizard.ts](../app/stores/wizard.ts) — add `scheme` state; `accent`/`accent2` become the generated palette (today a naive `hue+50`).
- [app/mock/presets.json](../app/mock/presets.json) — reframe entries as seeds (hue + optional default scheme).
- Consumers: `PalettePanel` (step 1), `HeroSection`, `ExportSection`, `ComponentsPanel`.

## Non-goals (later)

Image-extraction implementation, APCA contrast, export-format changes, and LocalStorage palette history are out of scope for this decision and its first implementation pass.
