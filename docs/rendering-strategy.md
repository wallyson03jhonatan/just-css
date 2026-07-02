# Rendering strategy — SSG, Nuxt Islands, and `<ClientOnly>`

**Status: evaluation + recommendation. Nothing here is applied yet.** No `nuxt.config.ts` changes were made in this branch; the proposed config at the end is for a follow-up branch.

This document answers: where do SSG, Nuxt Islands / server components, and `<ClientOnly>` fit in Just CSS — including the edge cases and trade-offs, not just the happy path.

## Two premises that decide everything

1. **"No JavaScript" is about the output, not the app.** The product's promise is that the *generated design system* is pure HTML/CSS. The Nuxt app that generates it still ships JS. So we optimize the app like any modern site — we are not obligated to avoid JS here.
2. **There is no backend and no per-user server data.** All dashboard state — `step`, `baseHue`, `mood` — lives in a client-side Pinia store ([app/stores/wizard.ts](../app/stores/wizard.ts)) with **deterministic defaults** (`step 1`, `baseHue 305`, `mood 'neobrutal'`). Nothing is fetched per request. This is the key fact: SSR buys us no data-freshness here, only first-paint speed, and every route is a candidate for prerendering.

Current config: `ssr` is unset (Nuxt default `true`), **no `routeRules`, no `nitro.prerender`**. So today everything is server-rendered on demand with no static output.

## Per-surface recommendation

### Landing (`/`, `/en`) → SSG (prerender)

Fully static, per-locale marketing content. Prerender it: best LCP/SEO, cacheable on any CDN, no server needed to serve it.

The interactive pieces are **islands of interactivity inside static HTML**, and they hydrate cleanly because their initial state is deterministic and matches what the server renders:

| Component | Interactive via | SSR default | Hydration risk |
|---|---|---|---|
| `HeroSection` | `ref(hue=305)` + slider | renders hue 305 | none — same on client |
| `MoodSystem` | `ref(active='neobrutal')` + tabs | renders neobrutal | none |
| `ExportSection` | `ref(fmt='css')` + `useClipboard` | renders CSS tab | none |

**Do not wrap these in `<ClientOnly>`** (see below).

### Dashboard (`/dashboard`, `/en/dashboard`) → prerender the shell (or SPA)

Because state is deterministic and server-data-free, two options both work:

- **Prerender the shell (recommended)** — the page is emitted as static HTML in its step-1 default state, then hydrates into the full interactive wizard. Instant first paint, static hosting, and it's `robots: noindex` anyway so there's no SEO downside to it being prebuilt.
- **Client-only (`ssr: false` for the route)** — ship it as a pure SPA island. Simpler mental model, but the user sees an empty shell until JS loads (worse perceived performance) for no real gain, since prerendering the deterministic default is free.

Recommendation: **prerender**. Reserve `ssr: false` only if a future step pulls in a genuinely browser-only dependency at the top level that's painful to guard.

### The clean target: fully static (`nuxt generate`)

With no backend, the honest end-state is a **fully prerendered static bundle** — `nitro.prerender.crawlLinks: true` walks from `/` through every `NuxtLink` and emits `/`, `/en`, `/dashboard`, `/en/dashboard` as static HTML. Matches the product's minimal-infra ethos: the whole thing can live on a CDN with no Node server. This is the recommended architecture once Sprint 1 stabilizes.

## Nuxt Islands / server components (`.server.vue`, `<NuxtIsland>`)

**What they are:** components rendered on the server (or at build time for prerendered routes) and delivered as HTML that is **never hydrated** — zero client JS for that subtree.

**Candidates here** (purely presentational, i18n-only, no reactivity): `FeatureGrid`, `TheFooter`, `FinalCta`, `ComponentGallery`, and `SharedComponentRender` (its forms are display-only — `@submit.prevent` with no bound state).

**Verdict: not now.** Trade-offs and edge cases:

- **Experimental.** Server components are behind `experimental.componentIslands` and their API/caveats still shift.
- **i18n across the island boundary is fragile.** Islands render in a limited context; reactive `useI18n()` locale switching doesn't flow across the boundary the way it does in the normal tree. For a bilingual app that's a real risk.
- **Props changes cost a server round-trip.** Fine when props are static, but it removes the "just re-render on the client" simplicity.
- **The payoff here is small.** On an *already-prerendered* page the markup is baked into the HTML regardless. The only extra saving from an island is the component's hydration JS — and these components are tiny (mostly CSS + a few i18n strings). Not worth the complexity yet.

Document as a **future bundle optimization** to revisit if the landing page's JS grows, not a Sprint 1 task. If we adopt it, start with the leafiest, text-only component (`TheFooter`) and verify locale switching still works in both `/` and `/en`.

## `<ClientOnly>` — use it precisely

`<ClientOnly>` renders its children only after hydration. Correct use is **browser-only APIs or non-deterministic content** that would otherwise cause a server↔client hydration mismatch. It has a real cost: the content is **absent from SSR/prerendered HTML** (bad for LCP and SEO, and it can cause layout shift). So it's a scalpel, not a default.

- **Legitimate:** [`ThemeToggle`](../app/components/shared/ThemeToggle.vue) — its icon/state derive from `localStorage` via `useColorMode`, which the server can't know. Already wrapped, with a fallback. **Keep it.**
- **Correction to an earlier audit:** `useClipboard` (in `ExportSection` and `step1/PalettePanel`) does **not** need `<ClientOnly>`. VueUse's `useClipboard` is SSR-safe — it guards `navigator`, and `copy()` only ever runs inside a click handler on the client. The rendered output doesn't depend on clipboard state, so there is no crash and no mismatch.
- **Anti-pattern to avoid:** wrapping deterministic-but-interactive components like `HeroSection` or `MoodSystem` in `<ClientOnly>`. They hydrate cleanly (their SSR defaults match client init), and wrapping them would pull the hero — the landing page's LCP element — out of the prerendered HTML. Don't.

Rule of thumb: reach for `<ClientOnly>` only when the correct server render is **unknowable at build/SSR time** (localStorage, `window`, `Date.now()`, random, viewport). Interactive ≠ client-only.

## Edge cases & trade-offs

- **Dark-mode FOUC.** `app.head.htmlAttrs['data-theme']` is hardcoded to `light` in [nuxt.config.ts](../nuxt.config.ts). A prerendered/SSR page therefore paints light first and flips to dark on hydration for dark-mode users. `useTheme` uses VueUse `useColorMode` directly and injects **no anti-flash inline script**. Mitigations (future branch): add a tiny inline head script that reads the stored theme before first paint, or adopt [`@nuxtjs/color-mode`](https://color-mode.nuxtjs.org) which ships that script automatically. This is orthogonal to SSG vs SSR — it's present today.
- **i18n + prerender.** `strategy: 'prefix_except_default'` means both `/` and `/en` (and the dashboard equivalents) must be emitted. `crawlLinks` covers this because every locale link is a `NuxtLink`, but if we ever list prerender routes explicitly, don't forget the `/en` variants.
- **SEO under prerender.** OG image is already disabled (no native renderer installed). Reactive `useSeoMeta` titles are fine — they're evaluated per route at prerender time and baked into each HTML file.

## Proposed config (for a follow-up branch — not applied here)

```ts
// nuxt.config.ts — PROPOSED, do not apply in the docs branch
export default defineNuxtConfig({
  routeRules: {
    '/**': { prerender: true },   // fully static; dashboard shell prerenders its step-1 default
  },
  nitro: {
    prerender: {
      crawlLinks: true,           // walk NuxtLinks → emits /, /en, /dashboard, /en/dashboard
      routes: ['/'],
    },
  },
})
```

Then `npm run generate` produces the static bundle. Validate: all four routes emitted, dark-mode flash handled, both locales present, and interactivity still hydrates (slider, tabs, copy, wizard).
