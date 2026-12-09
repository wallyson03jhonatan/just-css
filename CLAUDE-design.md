# CLAUDE-DESIGN.md

Visual design-system reference for Just CSS. Read this before touching styles so new UI stays consistent. Source of truth is the CSS itself — [app/assets/css/tokens.css](app/assets/css/tokens.css) and [app/assets/css/base.css](app/assets/css/base.css); this doc summarizes it.

> **Two color systems, don't confuse them.** The tokens below style _the app_. The palette the user _generates_ (OKLCH 50–950) is separate, produced at runtime from `useWizardStore().baseHue` — currently mocked in [app/utils/palette.ts](app/utils/palette.ts).

## Design tokens

All colors are OKLCH. Defined in `:root`; dark mode re-declares the **same names** under `html[data-theme='dark']`, so components never hardcode a color — they use the semantic var and get dark mode for free.

### Semantic tokens (theme-aware)

| Token         | Light                        | Role                                    |
| ------------- | ---------------------------- | --------------------------------------- |
| `--bg`        | `oklch(0.99 0.012 95)`       | page background                         |
| `--surface`   | `oklch(1 0 0)`               | cards / containers                      |
| `--surface-2` | `oklch(0.975 0.014 95)`      | secondary surface, alt sections         |
| `--ink`       | `oklch(0.22 0.03 285)`       | primary text + neobrutal borders/shadow |
| `--ink-soft`  | `oklch(0.46 0.03 285)`       | muted text                              |
| `--line`      | `oklch(0.9 0.02 285)`        | thin borders, dividers                  |
| `--shadow`    | `oklch(0.22 0.03 285 / 0.1)` | soft shadow base                        |

Dark overrides: `--bg` `oklch(0.19 0.025 285)`, `--surface` `oklch(0.235 0.028 285)`, `--surface-2` `oklch(0.27 0.03 285)`, `--ink` `oklch(0.96 0.01 285)`, `--ink-soft` `oklch(0.74 0.02 285)`, `--line` `oklch(0.34 0.03 285)`, `--shadow` `oklch(0 0 0 / 0.4)`.

### Brand palette + aliases

`--pink oklch(0.72 0.19 350)` · `--orange oklch(0.76 0.17 52)` · `--yellow oklch(0.86 0.15 95)` · `--green oklch(0.76 0.15 155)` · `--blue oklch(0.66 0.17 250)` · `--purple oklch(0.62 0.2 305)`.

Aliases: `--accent: var(--purple)`, `--accent-2: var(--pink)`. In color-driven UI, `--accent` is **overridden inline** per the user's hue (see below); the brand palette above is the static fallback and is used directly for decorative swatches/badges.

### Scale & type

`--radius: 18px` · `--maxw: 1180px` (`.wrap` container width). Fonts: `--font-display` = Bricolage Grotesque (headings), `--font-body` = Plus Jakarta Sans, `--font-mono` = Space Mono. Body is `17px / 1.55`; headings `line-height: 1.02`, `letter-spacing: -0.02em`, weight 700.

## The neobrutal formula

The signature look. Apply consistently:

- **Border:** `2px solid var(--ink)` (occasionally `2.5px` on hero-level cards).
- **Shadow:** hard offset, no blur, no spread — `Npx Npx 0 var(--ink)`. Offset scales with element size: `3px` (small buttons/inputs), `4px` (buttons, medium cards), `5px` (panels), `8px` (hero/large cards). Selected/active states may offset in `var(--accent)` instead of `--ink`.
- **Radius:** 8–18px (never fully pill except chips/tags, which use `999px`).
- **Motion:** hover lifts — `transform: translate(-2px, -2px)` + one step bigger shadow; active presses — `translate(2px, 2px)` + smaller shadow. Transitions `0.15s–0.2s`.

## Accent injection (dynamic color)

The user's chosen hue flows into components as an inline custom property, so all descendant CSS referencing `var(--accent)` recolors at once:

```vue
<div :style="{ '--accent': base }">  <!-- base = `oklch(0.6 0.19 ${wizard.baseHue})` -->
```

Used in [HeroSection.vue](app/components/landing/HeroSection.vue), [step1/PalettePanel.vue](app/components/dashboard/step1/PalettePanel.vue), [step3/ComponentsPanel.vue](app/components/dashboard/step3/ComponentsPanel.vue). `baseHue` lives in `useWizardStore` (default `305`).

## Moods (`data-mood`)

Six moods restyle the same markup via a `data-mood="..."` attribute on a wrapper. **Single source of truth: [moods.css](app/assets/css/moods.css)** — each `[data-mood='<key>']` block defines the full `--m-*` token contract (surface, border, radius, shadow, backdrop, font, ink, glow, link, scene-bg, btn-\*, input-\*, badge-\*). Preview components consume `var(--m-*, <neobrutal fallback>)` in their own scoped CSS; **no per-mood CSS lives outside moods.css**. Keys come from `MOOD_KEYS` in [app/utils/moods.ts](app/utils/moods.ts), kept in sync with [app/mock/moods.json](app/mock/moods.json) by a unit test.

| Mood        | Identity                                  | Card treatment                                                                                                                                                                                        |
| ----------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `minimal`   | whitespace, thin lines, calm              | `1px solid var(--line)`, 14px radius, **no shadow**                                                                                                                                                   |
| `neobrutal` | thick borders, offset shadow, solid color | `2px solid var(--ink)`, offset `Npx Npx 0 var(--ink)` (also the `var()` fallback everywhere)                                                                                                          |
| `soft`      | gradients, inner shadow, pastels          | **borderless**, 22px radius, neumorphic dual shadow + `inset` input shadows via `color-mix(in oklch, …)`                                                                                              |
| `glass`     | blur, transparency, depth                 | translucent surface + `backdrop-filter: blur(16px)`, 1px white-alpha border, gradient scene behind (`--m-scene-bg`); `@supports not (backdrop-filter…)` falls back to near-opaque surface             |
| `terminal`  | monospace, scanlines, phosphor green      | self-dark (same in both themes): `--font-mono` font, phosphor green ~11:1 on near-black (AAA), static scanlines via `repeating-linear-gradient` background, glow `text-shadow` — no flicker animation |
| `natural`   | subtle borders, small radius, muted tones | shadcn-like: `1px` subtle border, 8px radius, small layered shadow                                                                                                                                    |

Dark theme: `soft`, `glass`, `natural` re-declare shadow/alpha tokens under `html[data-theme='dark'] [data-mood='…']`; `terminal` is self-contained; `minimal`/`neobrutal` use theme-aware semantic vars.

Consumers: [MoodSystem.vue](app/components/landing/MoodSystem.vue) (landing demo, `.pv-*`), [step2/MoodPanel.vue](app/components/dashboard/step2/MoodPanel.vue) (mini skeleton `.mp-*`), [SharedComponentRender](app/components/shared/ComponentRender.vue) (`.r-*`, themed by the `data-mood` on the [step3/ComponentsPanel.vue](app/components/dashboard/step3/ComponentsPanel.vue) section).

## Buttons & controls (`base.css`)

| Class                     | Use                   | Key styles                                                                                              |
| ------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------- |
| `.btn`                    | primary               | `2px solid var(--ink)`, `var(--accent)` bg, `#fff`, radius 12px, shadow `4px 4px 0`, `11px 20px`        |
| `.btn.ghost`              | secondary             | `var(--surface)` bg, `var(--ink)` text                                                                  |
| `.btn.sm`                 | compact               | `8px 14px`, 14px, shadow `3px 3px 0`                                                                    |
| `.btn:disabled`           | —                     | opacity `0.45`, no transform                                                                            |
| `.icon-btn`               | icon-only             | `40×40`, radius 11px, **`1px solid var(--line)`** (thin, not neobrutal); hover → border `var(--accent)` |
| `.seg` + `.seg button`    | segmented tabs        | `1px solid var(--line)` group; mono 12.5px; `[aria-pressed='true']` → `var(--accent)` bg, `#fff`        |
| `.r-btn` / `.r-btn.ghost` | inside rendered demos | neobrutal button, shadow `3px 3px 0`                                                                    |

## Utility / text classes

`.wrap` (max-width container, `0 24px` gutters) · `.mono` (Space Mono) · `.eyebrow` (pill label, accent, `1px` border) · `.kicker` (accent section label, 13px) · `.lead` (19px intro, `--ink-soft`) · `.sub` (18px, `--ink-soft`, `max-width: 56ch`) · `.tag-chip` (mono pill, `999px`).

## Typography & spacing rhythm

- Hero title: `clamp(40px, 6vw, 68px)`. Section `h2`: `clamp(28px, 4vw, 42px)` (dashboard panels `40px` max).
- Landing section vertical padding: `72px 0`. Alternating sections use `background: var(--surface-2)` + `border-block: 1px solid var(--line)`.
- Sticky headers use `backdrop-filter: blur(14px)` over `color-mix(in oklch, var(--bg) ~82%, transparent)`.

## Mock data shapes (Sprint 0)

- [moods.json](app/mock/moods.json) — `{ key, i18n, tags[], tagsPt[] }`. `key` drives `data-mood` + i18n lookups; tags are localized (EN `tags`, PT `tagsPt`).
- [presets.json](app/mock/presets.json) — `{ name, hue, chips[] }` (e.g. `Grape` 305, `Sunset` 52, `Forest` 155, `Ocean` 250, `Bubblegum` 350). `chips` are `var(--brand)` refs for the preview dots; clicking calls `wizard.setHue(hue)`.
- [components.json](app/mock/components.json) — `{ key, tag, render, landing }`. `render` is a string (`login`/`signup`/`recover`/`carousel`/`buttons`/`badges`/`alert`/`progress`/`tabs`/`accordion`/`pricing`/`navmenu`/`chart`/`spinner`/`skeleton`/`datepicker`/`attachment`) matched to a `v-if` branch in [SharedComponentRender](app/components/shared/ComponentRender.vue); `key` maps to i18n `g.*` labels and to the `comp-<key>` anchor the step 3 map links to. Step 3 and the step 1 carousel list every entry; the landing gallery only those with `landing: true`.
