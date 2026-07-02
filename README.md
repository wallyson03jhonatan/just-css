# Just CSS

**Turn one color into a complete, JavaScript-free design system.**

Pick a base color and Just CSS generates a full OKLCH palette (50–950), semantic tokens, dark mode, and a copy-ready component kit — all output as plain HTML + CSS with **zero JavaScript in the result**. Built with Nuxt 4, bilingual (PT-BR / EN).

> The "no JavaScript" promise is about the **exported design system**, not this app — the Nuxt app itself ships JS to power the editor. See [docs/rendering-strategy.md](docs/rendering-strategy.md).

## What's inside

- **Landing** (`/`, layout `default`) — immersive marketing page with a live color playground.
- **Dashboard** (`/dashboard`, layout `dashboard`) — a 3-step wizard:
  1. **Palette** — base color → OKLCH scale 50–950 + WCAG contrast checks + copyable tokens.
  2. **Mood** — pick a style (`minimal` / `neobrutal` / `soft`); every component re-themes.
  3. **Components** — a library of pure HTML/CSS components styled by your palette + mood.

## Status

**Sprint 0** — setup + static visual done: pure CSS, mock data, i18n, dark mode.

The palette/contrast logic is intentionally faked for now: `app/utils/palette.ts` (`buildScale`, `mockContrast`) uses fixed lookup tables, and `app/mock/*.json` feeds the static UI. **Sprint 1** replaces these with a real perceptual OKLCH algorithm and real WCAG/APCA contrast.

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

Three Vitest projects, each with its own environment:

```bash
npm run test           # watch, all projects
npm run test:unit      # pure logic (node)
npm run test:nuxt      # component tests in a simulated Nuxt runtime
npm run test:e2e       # boots a real server and hits routes
npm run test:coverage  # coverage report (v8, on-demand only)
```

Run a single file: `npx vitest run test/unit/example.test.ts`. Filter by name: `npx vitest -t "renders the landing page"`.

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
  mock/           moods / presets / components JSON (Sprint 0 placeholders)
  pages/          index.vue · dashboard.vue
  stores/         wizard.ts (step / baseHue / mood)
  utils/          palette.ts (MOCK scale + contrast — replaced in Sprint 1)
i18n/locales/     pt.json · en.json
```

Components are auto-imported by path — `dashboard/step1/PalettePanel.vue` → `<DashboardStep1PalettePanel>`, `shared/ComponentRender.vue` → `<SharedComponentRender>`.

## Documentation

- **[CLAUDE.md](CLAUDE.md)** — architecture, conventions, and commands (for contributors and AI agents).
- **[CLAUDE-design.md](CLAUDE-design.md)** — the visual design system: tokens, the neobrutal formula, moods, button variants.
- **[docs/rendering-strategy.md](docs/rendering-strategy.md)** — how SSG, Nuxt Islands, and `<ClientOnly>` apply to this app (evaluation + recommendations).
