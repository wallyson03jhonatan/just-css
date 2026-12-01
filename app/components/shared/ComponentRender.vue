<script setup lang="ts">
defineProps<{ render: string }>()
const { t } = useI18n()

// The same render can be mounted several times on one page (carousel + gallery), so radio and details groups need unique names.
const uid = useId()
const tabs = ['tabOverview', 'tabTokens', 'tabCode'] as const
const faqs = [
  { q: 'faqJsQ', a: 'faqJsA' },
  { q: 'faqDarkQ', a: 'faqDarkA' },
] as const
const features = ['featTokens', 'featMoods', 'featExport'] as const

const navMenu = ['navPalettes', 'navMoods', 'navExport'] as const

const chartValues = [42, 58, 51, 74, 96, 63, 38]
const chartPeak = chartValues.indexOf(Math.max(...chartValues))
const chartDays = computed(() => t('g.chartDays').split(','))

// Fixed demo month (November 2026 starts on a Sunday), so SSR and client always render the same grid.
const DP_DAYS = 30
const DP_OFFSET = 0
const DP_SELECTED = 18
const DP_TODAY = 27
const dpWeek = computed(() => t('g.dpWeek').split(','))

const attImages = [
  { name: 'workspace.png', meta: 'PNG · 820 KB' },
  { name: 'desk-reference.jpg', meta: 'JPG · 1.1 MB' },
  { name: 'office-reference.jpg', meta: 'JPG · 940 KB' },
] as const
const attFiles = [
  { name: 'sales-dashboard.pdf', uploading: 64 },
  { name: 'message-renderer.tsx', meta: 'TypeScript · 12 KB', icon: 'carbon:code' },
] as const
</script>

<template>
  <div class="render">
    <!-- login -->
    <form v-if="render === 'login'" class="r-card" @submit.prevent>
      <p>
        <b>{{ t('pv.title') }}</b>
      </p>
      <label class="r-field">
        {{ t('pv.email') }}
        <input type="email" autocomplete="email" />
      </label>
      <label class="r-field">
        {{ t('pv.pass') }}
        <input type="password" autocomplete="current-password" />
      </label>
      <button class="r-btn" type="submit">
        {{ t('pv.btn') }}
      </button>
    </form>

    <!-- signup -->
    <form v-else-if="render === 'signup'" class="r-card" @submit.prevent>
      <p>
        <b>
          {{ t('g.signup') }}
        </b>
      </p>
      <label class="r-field">
        {{ t('g.name') }}
        <input type="text" autocomplete="name" />
      </label>
      <label class="r-field">
        {{ t('pv.email') }}
        <input type="email" autocomplete="email" />
      </label>
      <label class="r-field">
        {{ t('pv.pass') }}
        <input type="password" autocomplete="new-password" />
      </label>
      <button class="r-btn" type="submit">
        {{ t('g.create') }}
      </button>
    </form>

    <!-- recover / code -->
    <form v-else-if="render === 'recover'" class="r-card" @submit.prevent>
      <p>
        <b>
          {{ t('g.recover') }}
        </b>
      </p>
      <div class="otp">
        <input v-for="n in 4" :key="n" maxlength="1" inputmode="numeric" :aria-label="`Digit ${n}`" />
      </div>
      <button class="r-btn" type="submit">
        {{ t('g.verify') }}
      </button>
    </form>

    <!-- carousel -->
    <div v-else-if="render === 'carousel'" class="carousel">
      <div class="slides">
        <span style="background: var(--pink)" />
        <span style="background: var(--blue)" />
        <span style="background: var(--green)" />
      </div>
      <div class="dots"><i class="on" /><i /><i /></div>
    </div>

    <!-- buttons -->
    <div v-else-if="render === 'buttons'" class="stack">
      <button class="r-btn">
        {{ t('g.primary') }}
      </button>
      <button class="r-btn ghost">
        {{ t('g.secondary') }}
      </button>
    </div>

    <!-- badges -->
    <div v-else-if="render === 'badges'" class="badges">
      <span class="badge b1">New</span>
      <span class="badge b2">Beta</span>
      <span class="badge b3">Pro</span>
      <span class="badge b4">v4.0</span>
    </div>

    <!-- alert -->
    <div v-else-if="render === 'alert'" class="r-alert" role="status">
      <Icon name="carbon:checkmark-filled" class="r-alert-icon" />
      <div>
        <b>{{ t('g.alertTitle') }}</b>
        <p>{{ t('g.alertBody') }}</p>
      </div>
    </div>

    <!-- progress -->
    <div v-else-if="render === 'progress'" class="r-progress">
      <label class="r-progress-head" :for="`${uid}-progress`">
        <span>{{ t('g.progressLabel') }}</span>
        <span class="mono">68%</span>
      </label>
      <progress :id="`${uid}-progress`" max="100" value="68">68%</progress>
    </div>

    <!-- tabs -->
    <div v-else-if="render === 'tabs'" class="r-tabs">
      <div class="r-tablist" role="radiogroup" :aria-label="t('g.tabs')">
        <template v-for="(tab, i) in tabs" :key="tab">
          <input
            :id="`${uid}-${tab}`"
            class="r-tab-input"
            type="radio"
            :name="`${uid}-tabs`"
            :value="tab"
            :checked="i === 0"
          />
          <label class="r-tab" :for="`${uid}-${tab}`">{{ t(`g.${tab}`) }}</label>
        </template>
      </div>
      <p v-for="tab in tabs" :key="tab" class="r-tab-panel" :data-tab="tab">
        {{ t(`g.${tab}Body`) }}
      </p>
    </div>

    <!-- accordion -->
    <div v-else-if="render === 'accordion'" class="r-accordion">
      <details v-for="(faq, i) in faqs" :key="faq.q" :name="`${uid}-faq`" :open="i === 0">
        <summary>{{ t(`g.${faq.q}`) }}</summary>
        <p>{{ t(`g.${faq.a}`) }}</p>
      </details>
    </div>

    <!-- pricing -->
    <article v-else-if="render === 'pricing'" class="r-card r-pricing">
      <span class="r-plan mono">{{ t('g.plan') }}</span>
      <p class="r-price">
        <b>{{ t('g.price') }}</b>
        <span>{{ t('g.perMonth') }}</span>
      </p>
      <ul>
        <li v-for="f in features" :key="f">{{ t(`g.${f}`) }}</li>
      </ul>
      <button class="r-btn" type="button">
        {{ t('g.subscribe') }}
      </button>
    </article>

    <!-- navigation menu -->
    <nav v-else-if="render === 'navmenu'" class="r-nav" :aria-label="t('g.navLabel')">
      <ul class="r-navbar">
        <li>
          <details class="r-nav-menu" open>
            <summary>{{ t('g.navProduct') }}</summary>
            <ul class="r-nav-drop">
              <li v-for="item in navMenu" :key="item">
                <a href="#" @click.prevent>{{ t(`g.${item}`) }}</a>
              </li>
            </ul>
          </details>
        </li>
        <li>
          <a href="#" @click.prevent>{{ t('g.navPricing') }}</a>
        </li>
        <li>
          <a href="#" aria-current="page" @click.prevent>{{ t('g.navDocs') }}</a>
        </li>
      </ul>
    </nav>

    <!-- chart -->
    <figure v-else-if="render === 'chart'" class="r-card r-chart">
      <figcaption class="r-chart-head">
        <span>{{ t('g.chartTitle') }}</span>
        <span class="r-chart-total">
          <b>{{ t('g.chartTotal') }}</b>
          <em>{{ t('g.chartDelta') }}</em>
        </span>
      </figcaption>
      <div class="r-bars" role="img" :aria-label="t('g.chartSummary')">
        <span
          v-for="(v, i) in chartValues"
          :key="i"
          class="r-bar"
          :class="{ peak: i === chartPeak }"
          :style="{ '--h': `${v}%` }"
        />
      </div>
      <div class="r-bar-labels" aria-hidden="true">
        <span v-for="(d, i) in chartDays" :key="i">{{ d }}</span>
      </div>
    </figure>

    <!-- spinner -->
    <div v-else-if="render === 'spinner'" class="r-spinners">
      <span class="r-spin" role="status" :aria-label="t('g.spinnerLabel')" />
      <span class="r-spin-dots" aria-hidden="true"><i /><i /><i /></span>
      <button class="r-btn r-btn-busy" type="button" aria-disabled="true" aria-busy="true">
        <span class="r-spin sm" aria-hidden="true" />
        {{ t('g.spinnerSaving') }}
      </button>
    </div>

    <!-- skeleton -->
    <div
      v-else-if="render === 'skeleton'"
      class="r-card r-skeleton"
      role="status"
      aria-busy="true"
      :aria-label="t('g.skeletonLabel')"
    >
      <div class="sk-head">
        <span class="sk sk-avatar" />
        <div class="sk-lines">
          <span class="sk sk-line w60" />
          <span class="sk sk-line w40" />
        </div>
      </div>
      <span class="sk sk-block" />
      <span class="sk sk-line" />
      <span class="sk sk-line w80" />
    </div>

    <!-- datepicker -->
    <div v-else-if="render === 'datepicker'" class="r-card r-dp">
      <div class="r-dp-head">
        <span class="r-dp-arrow" aria-hidden="true">‹</span>
        <b :id="`${uid}-dp`">{{ t('g.dpMonth') }}</b>
        <span class="r-dp-arrow" aria-hidden="true">›</span>
      </div>
      <div class="r-dp-grid" role="radiogroup" :aria-labelledby="`${uid}-dp`">
        <span v-for="(w, i) in dpWeek" :key="`w${i}`" class="r-dp-wd" aria-hidden="true">{{ w }}</span>
        <template v-for="d in DP_DAYS" :key="d">
          <input
            :id="`${uid}-dp-${d}`"
            class="r-dp-input"
            type="radio"
            :name="`${uid}-dp`"
            :value="d"
            :checked="d === DP_SELECTED"
          />
          <label
            class="r-dp-day"
            :class="{ today: d === DP_TODAY }"
            :for="`${uid}-dp-${d}`"
            :style="d === 1 ? { gridColumnStart: DP_OFFSET + 1 } : undefined"
            >{{ d }}</label
          >
        </template>
      </div>
    </div>

    <!-- attachment -->
    <div v-else-if="render === 'attachment'" class="r-attach">
      <ul class="r-att-tiles">
        <li v-for="(img, i) in attImages" :key="img.name" class="r-att-tile">
          <span class="r-att-thumb" :class="`t${i + 1}`" aria-hidden="true" />
          <span class="r-att-name">{{ img.name }}</span>
          <span class="r-att-meta">{{ img.meta }}</span>
        </li>
      </ul>
      <ul class="r-att-files">
        <li v-for="f in attFiles" :key="f.name" class="r-att-file">
          <span class="r-att-icon">
            <span v-if="'uploading' in f" class="r-spin sm" role="status" :aria-label="t('g.spinnerLabel')" />
            <Icon v-else :name="f.icon" />
          </span>
          <span class="r-att-info">
            <span class="r-att-name" :class="{ shimmer: 'uploading' in f }">{{ f.name }}</span>
            <span class="r-att-meta">{{ 'uploading' in f ? t('g.attUploading', { p: f.uploading }) : f.meta }}</span>
          </span>
          <button class="r-att-remove" type="button" :aria-label="t('g.attRemove', { name: f.name })">
            <Icon name="carbon:close" />
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.render {
  display: grid;
  place-items: center;
  min-height: 190px;
  width: 100%;
  font-family: var(--m-font, var(--body));
  color: var(--m-ink, var(--ink));
  text-shadow: var(--m-glow, none);
}
.r-card {
  width: 100%;
  max-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.r-card h5 {
  font-family: var(--display);
  font-size: 18px;
}
.r-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
}
.r-card input {
  padding: 9px 11px;
  font-size: 14px;
  font-family: inherit;
  border: var(--m-input-border, 1.5px solid var(--line));
  border-radius: var(--m-input-radius, 8px);
  background: var(--m-input-bg, var(--bg));
  box-shadow: var(--m-input-shadow, none);
  color: inherit;
}
.r-btn {
  padding: 10px 14px;
  font-weight: 700;
  font-size: 14px;
  font-family: inherit;
  border: var(--m-btn-border, 2px solid var(--ink));
  border-radius: var(--m-btn-radius, 9px);
  background: var(--m-btn-bg, var(--accent));
  color: var(--m-btn-ink, #fff);
  cursor: pointer;
  box-shadow: var(--m-btn-shadow, 3px 3px 0 var(--ink));
}
.r-btn.ghost {
  background: var(--m-surface, var(--surface));
  color: var(--m-ink, var(--ink));
}
.otp {
  display: flex;
  gap: 8px;
  justify-content: center;
}
.otp input {
  width: 44px;
  height: 52px;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 200px;
}
.carousel {
  width: 100%;
  max-width: 280px;
}
.slides {
  display: flex;
  gap: 8px;
  height: 130px;
}
.slides span {
  flex: 1;
  border-radius: 12px;
  border: var(--m-border, 2px solid var(--ink));
}
.slides span:first-child {
  flex: 2;
}
.dots {
  display: flex;
  gap: 6px;
  justify-content: center;
  margin-top: 12px;
}
.dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--m-line, var(--line));
}
.dots i.on {
  background: var(--accent);
  width: 22px;
  border-radius: 4px;
}
.badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.badge {
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: var(--m-badge-radius, 999px);
  border: var(--m-badge-border, 2px solid var(--ink));
  box-shadow: var(--m-badge-shadow, none);
  color: var(--m-badge-ink, #fff);
}
.b1 {
  background: var(--m-badge-bg, var(--green));
}
.b2 {
  background: var(--m-badge-bg, var(--blue));
}
.b3 {
  background: var(--m-badge-bg, var(--purple));
}
.b4 {
  background: var(--m-badge-bg, var(--orange));
}
.r-alert {
  width: 100%;
  max-width: 280px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px 16px;
  font-size: 14px;
  text-align: left;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-left: 6px solid var(--m-link, var(--accent));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.r-alert-icon {
  flex: 0 0 auto;
  font-size: 20px;
  color: var(--m-link, var(--accent));
}
.r-alert p {
  margin-top: 2px;
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-progress {
  width: 100%;
  max-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}
.r-progress-head {
  display: flex;
  justify-content: space-between;
}
.r-progress progress {
  appearance: none;
  width: 100%;
  height: 16px;
  overflow: hidden;
  border: var(--m-input-border, 1.5px solid var(--line));
  border-radius: var(--m-input-radius, 8px);
  background: var(--m-input-bg, var(--bg));
  box-shadow: var(--m-input-shadow, none);
}
.r-progress progress::-webkit-progress-bar {
  background: transparent;
}
.r-progress progress::-webkit-progress-value {
  background: var(--m-link, var(--accent));
}
.r-progress progress::-moz-progress-bar {
  background: var(--m-link, var(--accent));
}
.r-tabs {
  width: 100%;
  max-width: 280px;
}
.r-tablist {
  position: relative;
  display: flex;
  gap: 6px;
}
/* Clip instead of display:none, so the radios stay keyboard-reachable. */
.r-tab-input,
.r-dp-input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.r-tab {
  flex: 1;
  padding: 8px 6px;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
  cursor: pointer;
  border: var(--m-btn-border, 2px solid var(--ink));
  border-radius: var(--m-btn-radius, 9px);
  background: var(--m-surface, var(--surface));
}
.r-tab-input:checked + .r-tab {
  background: var(--m-btn-bg, var(--accent));
  color: var(--m-btn-ink, #fff);
  box-shadow: var(--m-btn-shadow, 3px 3px 0 var(--ink));
}
.r-tab-input:focus-visible + .r-tab {
  outline: 2px solid var(--m-ink, var(--ink));
  outline-offset: 2px;
}
.r-tab-panel {
  display: none;
  margin-top: 12px;
  padding: 14px;
  font-size: 14px;
  text-align: left;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.r-tabs:has(.r-tab-input[value='tabOverview']:checked) [data-tab='tabOverview'],
.r-tabs:has(.r-tab-input[value='tabTokens']:checked) [data-tab='tabTokens'],
.r-tabs:has(.r-tab-input[value='tabCode']:checked) [data-tab='tabCode'] {
  display: block;
}
.r-accordion {
  width: 100%;
  max-width: 280px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
}
.r-accordion details {
  padding: 12px 14px;
  font-size: 14px;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.r-accordion summary {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-weight: 700;
  cursor: pointer;
  list-style: none;
}
.r-accordion summary::-webkit-details-marker {
  display: none;
}
.r-accordion summary::after {
  content: '+';
  font-family: var(--mono);
  color: var(--m-link, var(--accent));
}
.r-accordion details[open] summary::after {
  content: '−';
}
.r-accordion p {
  margin-top: 8px;
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-pricing {
  text-align: left;
}
.r-plan {
  align-self: flex-start;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 700;
  border: var(--m-badge-border, 2px solid var(--ink));
  border-radius: var(--m-badge-radius, 999px);
  background: var(--m-btn-bg, var(--accent));
  color: var(--m-btn-ink, #fff);
}
.r-price b {
  font-family: var(--m-font-display, var(--display));
  font-size: 30px;
}
.r-price span {
  color: var(--m-ink-soft, var(--ink-soft));
  font-size: 14px;
}
.r-pricing ul {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  font-size: 13px;
  list-style: none;
}
.r-pricing li::before {
  content: '✓';
  margin-right: 8px;
  font-weight: 700;
  color: var(--m-link, var(--accent));
}

.r-nav {
  align-self: start;
  width: 100%;
  max-width: 280px;
  min-height: 170px;
  font-size: 13px;
  font-weight: 700;
}
.r-navbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  list-style: none;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.r-navbar > li {
  position: relative;
}
.r-nav a,
.r-nav summary {
  display: block;
  padding: 7px 10px;
  border-radius: var(--m-btn-radius, 9px);
  color: inherit;
  cursor: pointer;
}
.r-nav summary {
  list-style: none;
}
.r-nav summary::-webkit-details-marker {
  display: none;
}
.r-nav summary::after {
  content: '▾';
  margin-left: 6px;
  color: var(--m-link, var(--accent));
}
.r-nav a:hover,
.r-nav summary:hover,
.r-nav-menu[open] > summary {
  background: color-mix(in oklch, var(--m-link, var(--accent)) 14%, transparent);
}
.r-nav a[aria-current='page'] {
  color: var(--m-link, var(--accent));
  text-decoration: underline;
  text-underline-offset: 4px;
}
.r-nav-drop {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  z-index: 1;
  min-width: 150px;
  padding: 6px;
  list-style: none;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}

.r-chart {
  max-width: 280px;
  margin: 0;
}
.r-chart-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-chart-total {
  white-space: nowrap;
}
.r-chart-total b {
  font-family: var(--m-font-display, var(--display));
  font-size: 20px;
  color: var(--m-ink, var(--ink));
}
.r-chart-total em {
  margin-left: 6px;
  font-style: normal;
  font-weight: 700;
  color: var(--m-link, var(--accent));
}
.r-bars {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 110px;
  padding: 0 2px;
  border-bottom: var(--m-input-border, 1.5px solid var(--line));
  background: repeating-linear-gradient(
    to top,
    transparent 0 26.5px,
    color-mix(in oklch, var(--m-line, var(--line)) 70%, transparent) 26.5px 27.5px
  );
}
.r-bar {
  flex: 1;
  height: var(--h);
  border: var(--m-btn-border, 2px solid var(--ink));
  border-bottom: 0;
  border-radius: 6px 6px 0 0;
  background: color-mix(in oklch, var(--m-link, var(--accent)) 40%, transparent);
}
.r-bar.peak {
  background: var(--m-link, var(--accent));
}
.r-bar-labels {
  display: flex;
  gap: 8px;
  padding: 0 2px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-bar-labels span {
  flex: 1;
  text-align: center;
}

.r-spinners {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}
.r-spin {
  display: inline-block;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border: 4px solid color-mix(in oklch, var(--m-link, var(--accent)) 22%, transparent);
  border-top-color: var(--m-link, var(--accent));
  border-radius: 50%;
  animation: r-rotate 1.5s linear infinite;
}
.r-spin.sm {
  width: 16px;
  height: 16px;
  border-width: 2.5px;
}
.r-btn .r-spin.sm {
  border-color: color-mix(in oklch, currentColor 30%, transparent);
  border-top-color: currentColor;
}
.r-spin-dots {
  display: flex;
  gap: 6px;
}
.r-spin-dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--m-link, var(--accent));
  animation: r-bounce 1s ease-in-out infinite;
}
.r-spin-dots i:nth-child(2) {
  animation-delay: 0.15s;
}
.r-spin-dots i:nth-child(3) {
  animation-delay: 0.3s;
}
.r-btn-busy {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: progress;
}
@keyframes r-rotate {
  to {
    transform: rotate(1turn);
  }
}
@keyframes r-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.6);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.sk-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.sk-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sk {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 6px;
  background: color-mix(in oklch, var(--m-ink, var(--ink)) 10%, transparent);
}
.sk::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in oklch, var(--m-surface, var(--surface)) 75%, transparent),
    transparent
  );
  animation: r-shimmer 1.4s ease-in-out infinite;
}
.sk-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
.sk-line {
  height: 10px;
}
.sk-block {
  height: 70px;
  border-radius: var(--m-input-radius, 8px);
}
.w80 {
  width: 80%;
}
.w60 {
  width: 60%;
}
.w40 {
  width: 40%;
}
@keyframes r-shimmer {
  to {
    transform: translateX(100%);
  }
}

.r-dp {
  max-width: 280px;
}
.r-dp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}
.r-dp-arrow {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  font-size: 18px;
  line-height: 1;
  border: var(--m-input-border, 1.5px solid var(--line));
  border-radius: var(--m-input-radius, 8px);
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-dp-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
  text-align: center;
}
.r-dp-wd {
  padding-bottom: 4px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-dp-day {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  font-size: 13px;
  font-weight: 600;
  border: 1.5px solid transparent;
  border-radius: var(--m-btn-radius, 9px);
  cursor: pointer;
}
.r-dp-day:hover {
  background: color-mix(in oklch, var(--m-link, var(--accent)) 14%, transparent);
}
.r-dp-day.today {
  border-color: var(--m-link, var(--accent));
}
.r-dp-input:checked + .r-dp-day {
  background: var(--m-btn-bg, var(--accent));
  color: var(--m-btn-ink, #fff);
  border: var(--m-btn-border, 2px solid var(--ink));
  box-shadow: var(--m-btn-shadow, 3px 3px 0 var(--ink));
}
.r-dp-input:focus-visible + .r-dp-day {
  outline: 2px solid var(--m-ink, var(--ink));
  outline-offset: 1px;
}

.r-attach {
  width: 100%;
  max-width: 300px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  text-align: left;
}
.r-att-tiles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 0;
  list-style: none;
}
.r-att-tile,
.r-att-file {
  min-width: 0;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-input-border, 1.5px solid var(--line));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-input-shadow, none);
  backdrop-filter: var(--m-backdrop, none);
}
.r-att-tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 5px 5px 7px;
}
.r-att-thumb {
  aspect-ratio: 1;
  margin-bottom: 4px;
  border-radius: calc(var(--m-radius, 14px) * 0.6);
}
.t1 {
  background:
    radial-gradient(circle at 30% 25%, color-mix(in oklch, var(--accent) 25%, white) 0 18%, transparent 19%),
    linear-gradient(160deg, color-mix(in oklch, var(--accent) 45%, white), var(--accent));
}
.t2 {
  background:
    linear-gradient(transparent 62%, color-mix(in oklch, var(--accent) 55%, black) 62%),
    linear-gradient(200deg, color-mix(in oklch, var(--accent) 30%, white), var(--accent));
}
.t3 {
  background:
    radial-gradient(circle at 70% 70%, color-mix(in oklch, var(--accent) 60%, black) 0 30%, transparent 31%),
    linear-gradient(120deg, var(--accent), color-mix(in oklch, var(--accent) 35%, white));
}
.r-att-name {
  overflow: hidden;
  font-weight: 700;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.r-att-meta {
  font-size: 11px;
  color: var(--m-ink-soft, var(--ink-soft));
}
.r-att-files {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0;
  list-style: none;
}
.r-att-file {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
}
.r-att-icon {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 16px;
  border-radius: calc(var(--m-radius, 14px) * 0.6);
  background: color-mix(in oklch, var(--m-ink, var(--ink)) 7%, transparent);
}
.r-att-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.r-att-name.shimmer {
  color: transparent;
  background: linear-gradient(
      90deg,
      var(--m-ink, var(--ink)) 40%,
      var(--m-ink-soft, var(--ink-soft)) 50%,
      var(--m-ink, var(--ink)) 60%
    )
    0 0 / 250% 100%;
  background-clip: text;
  animation: r-text-shimmer 1.8s linear infinite;
}
.r-att-remove {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  font-size: 14px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: inherit;
  cursor: pointer;
}
.r-att-remove:hover {
  background: color-mix(in oklch, var(--m-ink, var(--ink)) 8%, transparent);
}
@keyframes r-text-shimmer {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: 0 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .r-spin {
    animation-duration: 2.4s;
  }
  .r-spin-dots i,
  .sk::after,
  .r-att-name.shimmer {
    animation: none;
  }
  .r-att-name.shimmer {
    color: var(--m-ink-soft, var(--ink-soft));
    background: none;
  }
}
</style>
