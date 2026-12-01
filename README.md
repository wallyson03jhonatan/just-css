# Just CSS

**Turn one color into a complete, JavaScript-free design system.**

Pick a base color and Just CSS generates a full OKLCH palette (50–950), semantic tokens, dark mode, and a copy-ready component kit — all output as plain HTML + CSS with **zero JavaScript in the result**. Built with Nuxt 4, bilingual (PT-BR / EN).

## What's inside

- **Landing** (`/`, layout `default`) — immersive marketing page with a live color playground.
- **Dashboard** (`/dashboard`, layout `dashboard`) — a 3-step wizard:
  1. **Palette** — base color → OKLCH scale 50–950 + WCAG contrast checks + copyable tokens.
  2. **Mood** — pick a style (`minimal` / `neobrutal` / `soft`); every component re-themes.
  3. **Components** — a library of pure HTML/CSS components styled by your palette + mood.

## Status

Pure CSS, i18n and dark mode are done.

**Real:** color generation. `app/utils/palette.ts` builds the OKLCH scale (50–950), the 3-color harmony schemes and the WCAG contrast rows with [culori](https://culorijs.org), gamut-clamped to sRGB.

**Still mock:** `app/mock/{moods,presets,components}.json` feed the mood list, the preset seeds and the component gallery. Extracting a color from an uploaded image (step 1, "image" tab) is UI-only.

## Stack

- **[Nuxt 4](https://nuxt.com)** — `srcDir: app/`, file-based routing, auto-imports
- **[Pinia](https://pinia.vuejs.org)** — shared wizard state
- **[@nuxtjs/i18n](https://i18n.nuxtjs.org)** — PT-BR (default) / EN, `prefix_except_default`
- **[@vueuse/nuxt](https://vueuse.org)** — `useColorMode` (dark mode), `useClipboard`
- **[@nuxtjs/seo](https://nuxtseo.com)**, **[@nuxt/image](https://image.nuxt.com)**, **[@nuxt/icon](https://github.com/nuxt/icon)**, **[@nuxt/fonts](https://github.com/nuxt/fonts)**
- **[Vitest](https://vitest.dev)** + **[@nuxt/test-utils](https://nuxt.com/docs/getting-started/testing)**
- Styling is **hand-written CSS** in OKLCH — no UI framework.

## Quickstart

```bash
npm install
npm run dev        # dev server on http://localhost:3000
npm run build      # production build
npm run preview    # preview the built app
```

## Testing

Two Vitest projects, split by what each one proves:

```bash
npm run test              # single run, both projects
npm run test:watch        # watch mode
npm run test:unit         # pure logic in node — palette math, data contracts
npm run test:integration  # real flows in a simulated Nuxt runtime
```

Integration tests mount real components against the real Pinia store and assert **multiple states** — walking the wizard 1→2→3, driving the hue slider, switching harmony schemes — instead of one render per component.

Run a single file: `npx vitest run test/unit/palette.test.ts`. Filter by name: `npx vitest -t "each harmony scheme yields its own trio"`.

See [CLAUDE.md](CLAUDE.md) for the full test-architecture rationale.

## Project structure

```
app/
  assets/css/     tokens.css (OKLCH design tokens) + base.css + main.css
  components/
    landing/      marketing sections (HeroSection, MoodSystem, ExportSection, …)
    dashboard/    wizard panels (step1/PalettePanel, step2/MoodPanel, step3/…)
    shared/       BrandLogo, ThemeToggle, LangSwitch, ComponentRender
  composables/    useTheme (dark mode)
  layouts/        default (landing) · dashboard
  mock/           moods / presets / components JSON (still mock)
  pages/          index.vue · dashboard.vue
  stores/         wizard.ts (step / baseHue / scheme / mood)
  utils/          palette.ts (OKLCH scale + harmony + WCAG contrast) · moods.ts
i18n/locales/     pt.json · en.json
test/
  unit/           pure logic, node env
  integration/    component + store flows, Nuxt runtime
```

Components are auto-imported by path — `dashboard/step1/PalettePanel.vue` → `<DashboardStep1PalettePanel>`, `shared/ComponentRender.vue` → `<SharedComponentRender>`.

## Documentation

- **[CLAUDE.md](CLAUDE.md)** — architecture, conventions, and commands (for contributors and AI agents).
- **[CLAUDE-DESIGN.md](CLAUDE-DESIGN.md)** — the visual design system: tokens, the neobrutal formula, moods, button variants.
