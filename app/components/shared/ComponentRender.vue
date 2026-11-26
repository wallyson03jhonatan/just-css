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
.r-tab-input {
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
</style>
