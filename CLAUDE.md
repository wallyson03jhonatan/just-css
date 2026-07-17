# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Related docs:** [README.md](README.md) (overview + quickstart) · [CLAUDE-design.md](CLAUDE-design.md) (visual design-system reference) · [docs/rendering-strategy.md](docs/rendering-strategy.md) (SSG / Islands / ClientOnly diagnosis) · [docs/palette-generation.md](docs/palette-generation.md) (Sprint 1 palette-generation strategy).

## What this is

**Just CSS** — Nuxt 4 app that turns one base color into a complete, JavaScript-free design system. Bilingual (PT-BR default / EN). Two surfaces:

- **Landing** (`/`, layout `default`) — immersive marketing page, 6 sections.
- **Dashboard** (`/dashboard`, layout `dashboard`) — 3-step wizard: (1) Palette OKLCH 50–950, (2) Mood system, (3) Component library.

Current state: **Sprint 0** — setup + static visual with pure CSS, mock data, i18n, dark mode. Palette/contrast logic is intentionally faked; see "Mock vs. real" below.

## Commands

```bash
npm run dev          # dev server on :3000
npm run build        # production build
npm run preview      # preview built app
npm run generate     # static generation

npm run test         # vitest watch (all projects, no coverage)
npm run test:unit    # only the `unit` project (node env, pure logic)
npm run test:nuxt    # only the `nuxt` project (Nuxt runtime, component tests)
npm run test:e2e     # only the `e2e` project (boots real server)
npm run test:coverage # coverage report (v8, on-demand only)
```

Run a single test file: `npx vitest run test/unit/example.test.ts`. Filter by name: `npx vitest -t "renders the landing page"`.

## Test architecture (vitest projects)

`vitest.config.ts` defines three `projects`, each with a distinct environment:

- **`unit`** (`test/unit/`, node) — pure functions, stores, utils in isolation. No Nuxt runtime.
- **`nuxt`** (`test/nuxt/`, `environment: 'nuxt'` via `defineVitestProject` + happy-dom) — runs inside a simulated Nuxt runtime with **auto-imports** available (`useI18n`, `useWizardStore`, …). Mount components with `mountSuspended` / stub imports with `mockNuxtImport` from `@nuxt/test-utils/runtime`. No real server. *`test/nuxt/` does not exist yet — it is scaffolding for the first component test.*
- **`e2e`** (`test/e2e/`, node + `setup()` from `@nuxt/test-utils/e2e`) — builds and boots the app, hits real routes via `$fetch`.

Coverage is **off by default** (only the `--coverage` flag turns it on) and scoped to `app/**`. Thresholds are commented out until real tests cover `app/**`.

## Code architecture

Nuxt 4 with `srcDir` = `app/`. Rely on auto-imports — do **not** add manual imports for the following:

- **Components** auto-import by path, prefixed with directory segments. `app/components/dashboard/step1/PalettePanel.vue` → `<DashboardStep1PalettePanel>`; `app/components/landing/HeroSection.vue` → `<LandingHeroSection>`; `app/components/shared/ComponentRender.vue` → `<SharedComponentRender>`.
- **Stores** (`app/stores/`) — `useWizardStore` is available everywhere.
- **Composables** (`app/composables/`) — e.g. `useTheme`.
- **Utils** (`app/utils/`) — e.g. `buildScale`, `mockContrast`.

**Central state:** `useWizardStore` (Pinia, options style) holds `step` (1|2|3), `baseHue`, `mood`. Getters `scale`/`accent`/`accent2` derive from `baseHue`. Both the landing hero and the dashboard read from it, so a hue/mood change is reflected live via CSS custom properties — no per-component color logic.

**i18n:** `@nuxtjs/i18n`, `strategy: 'prefix_except_default'` (PT unprefixed, EN under `/en`). Message files in `i18n/locales/{pt,en}.json`. Use `$t()` / `useI18n()` only — the `v-t` directive was removed in i18n v10, so there is no `bundle.optimizeTranslationDirective` option. Locale-aware links via `useLocalePath` / `useSwitchLocalePath`.

**Theming / CSS:** all styling is hand-written CSS (the product's premise is zero JS). Global entry `app/assets/css/main.css` imports `tokens.css` (design tokens) + `base.css` + `moods.css`. Colors are OKLCH custom properties in `:root`; **dark mode** overrides them under `html[data-theme='dark']`. Dark mode is driven by `useTheme` (`useColorMode`, attribute `data-theme`, storage key `jc-theme`).

**Neobrutal aesthetic convention:** 2px `var(--ink)` borders + offset hard shadow `Npx Npx 0 var(--ink)`.

**Mood system:** 6 moods (`MOOD_KEYS` in `app/utils/moods.ts`, synced with `app/mock/moods.json` by a unit test). Each `[data-mood='<key>']` block in `app/assets/css/moods.css` (single source of truth) defines the full `--m-*` token contract; previews (landing `MoodSystem`, dashboard step 2 `MoodPanel`, step 3 demos via `SharedComponentRender`) consume `var(--m-*, <neobrutal fallback>)` in their own scoped CSS. Never add per-mood CSS inside components — extend `moods.css`. Details in [CLAUDE-design.md](CLAUDE-design.md).

## Mock vs. real (important)

`app/utils/palette.ts` and `app/mock/*.json` are **Sprint 0 placeholders**:

- `buildScale(hue)` uses fixed Lightness/Chroma lookup tables — not a real perceptual algorithm.
- `mockContrast(hue)` returns hardcoded ratios — no real WCAG/APCA computation.
- `app/mock/{moods,presets,components}.json` feed the static UI.

Sprint 1 replaces these with a real OKLCH generation algorithm and real contrast validation. When touching palette/contrast, expect to remove the mocks rather than build on them. The chosen approach (runtime OKLCH generation + harmony schemes + WCAG contrast via `culori`) is specified in [docs/palette-generation.md](docs/palette-generation.md).

## Gotchas

- **OG image is disabled** (`ogImage: { enabled: false }` in `nuxt.config.ts`) — `@nuxtjs/seo` → `nuxt-og-image` needs a native renderer (`@takumi-rs/core`) that isn't installed. Re-enable once an OG template is defined.
- `vite.optimizeDeps.include` in `nuxt.config.ts` pre-bundles `@unhead/schema-org/vue` + Vue devtools to silence the dev-time "discovered new dependencies at runtime" reload. Leave it unless those deps change.
