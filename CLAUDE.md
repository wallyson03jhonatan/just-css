# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Related docs:** [README.md](README.md) (overview + quickstart) · [CLAUDE-DESIGN.md](CLAUDE-DESIGN.md) (visual design-system reference)

## What this is

**Just CSS** — Nuxt 4 app that turns one base color into a complete, JavaScript-free design system. Bilingual (PT-BR default / EN). Two surfaces:

- **Landing** (`/`, layout `default`) — immersive marketing page, 6 sections.
- **Dashboard** (`/dashboard`, layout `dashboard`) — 3-step wizard: (1) Palette OKLCH 50–950, (2) Mood system, (3) Component library.

Current state: pure CSS, i18n and dark mode done; OKLCH palette + WCAG contrast generation is real; the mood/preset/component catalogs are still JSON mock. See "Mock vs. real" below.

## Commands

```bash
npm run dev          # dev server on :3000
npm run build        # production build
npm run preview      # preview built app
npm run generate     # static generation

npm run test             # single run, both projects
npm run test:watch       # watch mode
npm run test:unit        # only the `unit` project (node env, pure logic)
npm run test:integration # only the `integration` project (Nuxt runtime, real flows)

npm run lint:eslint:check    # eslint (code quality only, no formatting rules)
npm run lint:eslint:fix
npm run lint:prettier:check  # prettier --check .
npm run lint:prettier:fix    # prettier --write .
npm run typecheck            # nuxt typecheck (vue-tsc: .ts + .vue templates, app + both test projects)

npm run commit           # commitizen prompt (adapter @commitlint/cz-commitlint)
```

**Node** is pinned in `.nvmrc` (`nvm use`); CI reads the same file. **Commits** follow Conventional Commits (`@commitlint/config-conventional` in `commitlint.config.js`), checked by the husky `commit-msg` hook and again in CI. **CI** (`.github/workflows/`, on `pull_request`): `linting.yaml` runs the Prettier check, the ESLint check, the typecheck and commitlint over the PR's commits; `tests.yaml` runs `npm test`, which includes the PT/EN catalogue parity check (`test/unit/i18n.test.ts`: same keys and same `{placeholders}` per key). The root `tsconfig.json` references `test/unit/tsconfig.json`, which is how the typecheck reaches the unit tests; integration tests get there via `typescript.tsConfig.include`.

**Formatting is Prettier's job, linting is ESLint's** — the split the Nuxt ESLint docs recommend. `.prettierrc` holds the style (no semicolons, single quotes, trailing commas, width 120); `eslint-config-prettier` is the last entry in `eslint.config.mjs` and switches off every ESLint rule that would fight it. Don't re-add `eslint.config.stylistic` in `nuxt.config.ts` or layout rules like `max-len` / `vue/max-attributes-per-line`.

Run a single test file: `npx vitest run test/unit/palette.test.ts`. Filter by name: `npx vitest -t "each harmony scheme yields its own trio"`.

## Test architecture (vitest projects)

`vitest.config.ts` defines two `projects`. There is no e2e project and no coverage config — both were dropped as cost without payoff.

- **`unit`** (`test/unit/`, node) — pure functions and data contracts in isolation. No Nuxt runtime. Has its own `test/unit/tsconfig.json` (extends the generated node config, re-enables `types: ['node']` for `node:fs`).
- **`integration`** (`test/integration/`, `environment: 'nuxt'` via `defineVitestProject` + happy-dom) — runs inside a simulated Nuxt runtime with **auto-imports** available (`useI18n`, `useWizardStore`, …). Mount with `mountSuspended` / stub imports with `mockNuxtImport`, both from `@nuxt/test-utils/runtime`. No real server.

`environment: 'nuxt'` is the _environment_ name from `@nuxt/test-utils` — unrelated to the project name, which is `integration`.

**Writing integration tests:** assert **multiple states**, not one render. A test drives the real store and checks what the DOM does across the transitions (`wizard-flow.test.ts` walks steps 1→2→3 and back; `palette-panel.test.ts` moves the hue slider, cycles all 3 harmony schemes, applies a preset). Two rules:

- The Pinia store is a singleton per test file — reset it in `beforeEach` (`useWizardStore().$reset()`) or state leaks between cases.
- Assert colors via the `title` attribute (raw string), not `style.background` — happy-dom normalizes CSS and mangles `oklch()`.

## Code architecture

Nuxt 4 with `srcDir` = `app/`. Rely on auto-imports — do **not** add manual imports for the following:

- **Components** auto-import by path, prefixed with directory segments. `app/components/dashboard/step1/PalettePanel.vue` → `<DashboardStep1PalettePanel>`; `app/components/landing/HeroSection.vue` → `<LandingHeroSection>`; `app/components/shared/ComponentRender.vue` → `<SharedComponentRender>`.
- **Stores** (`app/stores/`) — `useWizardStore` is available everywhere.
- **Composables** (`app/composables/`) — e.g. `useTheme`, `useImagePalette`.
- **Utils** (`app/utils/`) — e.g. `buildScale`, `buildPalette`, `buildContrast`, `extractColors`, `toImagePalette`, `decodeImagePixels`.

**Central state:** `useWizardStore` (Pinia, options style) holds `step` (1|2|3), `baseHue`, `scheme`, `mood`. Getters `scale`/`accent`/`accent2` derive from `baseHue`. Both the landing hero and the dashboard read from it, so a hue/mood change is reflected live via CSS custom properties — no per-component color logic.

**i18n:** `@nuxtjs/i18n`, `strategy: 'prefix_except_default'` (PT unprefixed, EN under `/en`). Message files in `i18n/locales/{pt,en}.json`. Use `$t()` / `useI18n()` only — the `v-t` directive was removed in i18n v10, so there is no `bundle.optimizeTranslationDirective` option. Locale-aware links via `useLocalePath` / `useSwitchLocalePath`.

**Theming / CSS:** all styling is hand-written CSS (the product's premise is zero JS). Global entry `app/assets/css/main.css` imports `tokens.css` (design tokens) + `base.css` + `moods.css`. Colors are OKLCH custom properties in `:root`; **dark mode** overrides them under `html[data-theme='dark']`. Dark mode is driven by `useTheme` (`useColorMode`, attribute `data-theme`, storage key `jc-theme`), which is the attribute's only writer: never set `data-theme` in `app.head.htmlAttrs` — unhead re-applies head attrs after hydration and overwrites the stored theme (dark resets to light on every reload). `:root` is already the light theme, so SSR needs no attribute.

**Neobrutal aesthetic convention:** 2px `var(--ink)` borders + offset hard shadow `Npx Npx 0 var(--ink)`.

**Mood system:** 6 moods (`MOOD_KEYS` in `app/utils/moods.ts`, synced with `app/mock/moods.json` by a unit test). Each `[data-mood='<key>']` block in `app/assets/css/moods.css` (single source of truth) defines the full `--m-*` token contract; previews (landing `MoodSystem`, dashboard step 2 `MoodPanel`, step 3 demos via `SharedComponentRender`) consume `var(--m-*, <neobrutal fallback>)` in their own scoped CSS. Never add per-mood CSS inside components — extend `moods.css`. Details in [CLAUDE-DESIGN.md](CLAUDE-DESIGN.md).

## Comments

Comments are forbidden — no exceptions, including tool directives (`eslint-disable`, `@ts-check`, `@ts-expect-error`). If a lint rule fires, change the code instead of silencing it (e.g. component tags in `components.json` are plain text rendered with `{{ }}`, so no `v-html`). Non-obvious _why_ belongs in this file or in [CLAUDE-DESIGN.md](CLAUDE-DESIGN.md), not in the code.

## Mock vs. real (important)

**Real — `app/utils/palette.ts`.** Color generation is no longer mocked. It runs at runtime on `culori`:

- `buildScale(hue)` → 11 stops (50–950). Lightness descends monotonically from a fixed ramp; chroma peaks mid-scale and is then clamped per stop to whatever survives the sRGB gamut for that hue (`clampChroma`, floored so rounding can't push it back out).
- `buildPalette(hue, scheme)` → exactly 3 colors (`primary` / `accent` / `accent-2`) at a fixed L/C anchor, hue-rotated by the scheme offsets: analogous `[0,-30,30]`, triadic `[0,120,240]`, split-complementary `[0,150,210]`.
- `buildContrast(hue)` → real WCAG ratios (`wcagContrast`) for text/large/ui, picking the higher-contrast foreground between white and the app ink.

All three are pure and deterministic — that is what `test/unit/palette.test.ts` covers.

**Real — image extraction (`app/utils/extract.ts`).** Step 1's "image" tab runs K-means at runtime:

- `extractColors(rgba, { k = 3 })` → up to `k` dominant colors sorted by population, each `{ l, c, h, css, weight }` with `css` in the exact same `oklchCss` format as the scale and `h` already an **integer**. Clusters in **OKLab** (Euclidean distance there is ΔE-OK). Deterministic — **no RNG**: seeds come from weighted farthest-point (k-means++ with argmax instead of a weighted sample), and it leans on `Map` insertion order + stable `Array.sort`. Never throws: empty/all-transparent/truncated input → `[]`.
- `toImagePalette(colors)` → the same colors labeled `primary` / `accent` / `accent-2` (reusing `ROLES` from `palette.ts`), **primary first**, or `[]` when no cluster clears `MIN_CHROMA`. Primary is the highest `weight × chroma`, **not** the most populous — in a real photo that is desaturated wall/sky/skin, whose hue is numeric noise. Achromatic clusters stay in the list as accents (the list is what the UI paints next to the thumbnail) but can never be primary. Fewer than 3 distinct colors → fewer roles, no padding.
- **The primary's hue seeds `baseHue`, and that is the only thing written to the store** — scale/harmony/contrast/tokens stay formula-derived from it, on the project's fixed L/C ramp. The trio is component-local (`useImagePalette`), not store state.

**`decodeImagePixels` (`app/utils/imagePixels.ts`) is the only code in the extraction path that touches canvas** — deliberately isolated, because happy-dom has no canvas adapter here (`getContext('2d')` returns `null`, `createImageBitmap` throws for a Blob). It is therefore the single `mockNuxtImport` seam in `test/integration/palette-image.test.ts`, which keeps `extractColors`/`toImagePalette`/store/render all real. Anything pixel-related belongs in `extract.ts` (node-testable), never in the decode file.

**Still mock — `app/mock/*.json`.** `{moods,presets,components}.json` feed the mood list, the preset seeds and the component gallery (`landing: true` picks which components the landing shows).

## Gotchas

- **`baseHue` is an integer everywhere.** The slider is `step=1`, preset/swatch highlighting compares it with `===`, and `.hueval` prints it raw. `extractColors` already emits an integer `h`, so nothing downstream needs to round — keep it that way, or the auto-selected swatch silently stops matching `.on`. Round **once, from the raw hue**: pure green is `142.4954`, so `Math.round` gives 142 but rounding through `round(h, 1)` first gives 143. Related: `palette.ts` clamps chroma at full hue precision but prints `round(h, 1)`, so a fractional hue could print a color just outside the gamut; integers avoid it entirely.
- **`URL.createObjectURL` in the integration env is Node's**, not happy-dom's, and it rejects a happy-dom `File`. `test/integration/palette-image.test.ts` shims it in two lines — needed by any test that mounts something using `useObjectUrl`.
- **Font tokens must keep the `--font-` prefix** (`--font-display` / `--font-body` / `--font-mono` in `tokens.css`). `@nuxt/fonts` only scans CSS variables named `--font*` (`processCSSVariables: 'font-prefixed-only'`); under any other name no `@font-face` is emitted and every family silently falls back to `system-ui`. `weights` in `nuxt.config.ts` must list every weight the CSS uses (the default is `400 700` only; Space Mono has just 400/700 on Google).
- **Page titles carry only their own part.** `nuxt-seo-utils` applies `%s %separator %siteName`, so `useSeoMeta({ title })` must not append "Just CSS" (it would print twice). Exception: the error page gets template `%s`, which is why `error.vue` adds `· Just CSS` itself.
- **OG image is disabled** (`ogImage: { enabled: false }` in `nuxt.config.ts`) — no OG template exists yet. Keep the key: it skips `nuxt-og-image`'s setup and its "no renderer installed" warning. Re-enabling needs a renderer (`@takumi-rs/core`), a `NUXT_APP_SECRET` of 32+ chars for SSR OG requests, and `global: true` on any font used only in OG images.
- **`skewProtection: false` and `aiReady: false`** — `@nuxtjs/seo` 6 bundles `nuxt-skew-protection` (registers a service worker for every visitor and copies old builds' chunks from `node_modules/.cache/nuxt-seo`) and `nuxt-ai-ready` (global server middleware + `/llms.txt`, `*.md` routes) on by default. Both are off to keep the shipped JS and public surface what they were before v6; turn one on only as a deliberate choice.
- **`typescript.tsConfig.include` in `nuxt.config.ts` is load-bearing.** `@nuxt/kit` hardcodes `test/nuxt/**/*` into the generated `.nuxt/tsconfig.app.json`; since our tests live in `test/integration/`, that entry adds them back. Remove it and every auto-import in `test/integration/` loses its types (the tests still _run_ — only TS/editor breaks).
- **No multi-statement inline handlers in templates.** With `semi: false`, Prettier splits `@click="a(); b()"` into one statement per line, which the Vue compiler rejects (`Error parsing JavaScript expression`). Move them into a function in `<script setup>` (e.g. `pickSwatch` / `applyPreset` in `PalettePanel.vue`).
- **On Windows, run Vitest from an uppercase drive path (`C:\…`).** Launched from `c:\…` (Git Bash's `/c/…` resolves to lowercase), Vite loads two copies of Vitest and every suite fails with `Vitest failed to find the runner` / `Cannot read properties of undefined (reading 'config')`.
- **The step 1 preview carousel lists every entry in `components.json`** (`DashboardStep1PreviewCarousel`). Its interval starts in `onMounted` on purpose — one started during SSR would never be cleared. Integration tests fake only `setInterval`/`clearInterval`, so `mountSuspended` still resolves.
- `vite.optimizeDeps.include` in `nuxt.config.ts` pre-bundles `@unhead/schema-org/vue` + `culori` to silence the dev-time "discovered new dependencies at runtime" reload. Never add `@vue/devtools-*` back: the hoisted `@vue/devtools-kit` is pinia's v8, while `@nuxt/devtools` 4 needs v9 (nested), so pre-bundling the hoisted one breaks hydration (`does not provide an export named 'connectDevtoolsIframeClient'`).
- **Explicit dependencies that used to be transitive:** `@nuxt/devtools` (Nuxt ≥ 4.7 no longer ships it; `devtools: { enabled: true }` only shows an install prompt without it) and `@iconify-json/carbon` (came via `@nuxtjs/seo` 5's devtools layer; without it `<Icon name="carbon:…">` falls back to the remote Iconify API).
- **Held-back versions:** `typescript` stays on 6.x — TS 7 is the native port with no JS API, which breaks `vue-tsc` (`./lib/tsc` not exported) and `typescript-eslint` (peer `<6.1.0`). `commitizen` 4.x and `inquirer` 12.x are capped by `@commitlint/cz-commitlint`'s peer range. Bump them only when those peers allow it.

## Implementation notes

The _why_ behind code that looks odd but is deliberate. Read before "simplifying" any of it.

- **`palette.ts`** — `oklchCss` receives `c` already floored by `gamutChroma` and must not round it again (rounding up can leave the sRGB gamut). Its `round`/`floor` helpers stay private: `app/utils/` is auto-imported, so a global `round()` would leak everywhere. `ROLES` is shared with `extract.ts` so the two role lists can't drift.
- **`extract.ts`** — `alphaMin` is 8, not 128, because `getImageData` is not premultiplied. Extracted colors skip `clampChroma` (it would crush pure blue). An empty cluster freezes and is dropped rather than respawned, and ties go to the lowest centroid index — both keep the output deterministic.
- **`imagePixels.ts`** — 128px max side keeps K-means in single-digit ms. The canvas is filled white before `drawImage` so alpha composites the way the user sees it on `--bg`; `willReadFrequently` avoids a GPU readback on the single `getImageData`.
- **`useImagePalette`** — each `accept` call gets a request id and only the latest may write `file`/`swatches`/`error`/`busy` or return a hue, so a slow earlier decode can't overwrite a newer pick. `useObjectUrl` already revokes old URLs; never revoke by hand.
- **`PalettePanel.vue`** — `useDropZone` gets no `dataTypes`: with it, a non-matching drop is rejected _before_ `onDrop`, silently; MIME is validated in the composable instead. `onPick` clears the input after reading it, or re-picking the same file fires no `change`. Image swatches use their own `image-<role>` copy key, distinct from the harmony cards'.
- **`ComponentsPanel.vue`** — the map scrolls with `scrollIntoView` and never writes `#comp-*` to the URL: the wizard step isn't in the URL, so a reloaded hash would target a hidden panel. Reduced motion uses `behavior: 'instant'` because `html` has a global `scroll-behavior: smooth` that `'auto'` would inherit.
- **`ComponentRender.vue`** — radio/`details` group names come from `useId()` because the same render is mounted several times on one page. The datepicker month is fixed (November 2026, starts on a Sunday) so SSR and client render the same grid.
- **`PreviewCarousel.vue`** — a swipe moves the track without touching `index`; `useScroll`'s `onStop` resyncs it. A resize re-snaps to the current slide. Reduced motion starts paused instead of disabling autoplay, so the toggle still means what it says.
- **`error.vue`** — `useRequestURL()` resolves to Nuxt's internal `/__nuxt_error`; read the path from the error payload.
- **Accent color** — every surface takes the accent from the gamut-clamped palette (`wizard.primary`, or `buildPalette(hue, …).colors[0]` where the hue is local, as in the hero). Never hand-build `oklch(0.6 0.19 ${hue})`: it can fall outside sRGB and differ from step 1.
- **Tests** — `palette-image.test.ts` resolves the decode promise by hand where `busy` must be observed (an already-resolved mock races Vue's scheduler). Label-activation tests mount with `attachTo: document.body`, since `for` resolves through the document.
