<script setup lang="ts">
import components from '~/mock/components.json'

const { t } = useI18n()
const wizard = useWizardStore()

const base = computed(() => `oklch(0.6 0.19 ${wizard.baseHue})`)
const motion = usePreferredReducedMotion()

// Scroll without writing the hash: the wizard step is not in the URL, so a reloaded #comp-* would target a hidden panel.
function jumpTo(key: string) {
  const card = document.getElementById(`comp-${key}`)
  if (!card) return
  card.scrollIntoView({ behavior: motion.value === 'reduce' ? 'instant' : 'smooth', block: 'start' })
  card.focus({ preventScroll: true })
}
</script>

<template>
  <section class="panel" :data-mood="wizard.mood" :style="{ '--accent': base }">
    <header class="p-head">
      <span class="kicker mono">{{ t('dash.s3kicker') }}</span>
      <h2>{{ t('dash.s3title') }}</h2>
      <p class="sub">
        {{ t('dash.s3sub') }}
      </p>
    </header>

    <div class="toolbar">
      <div class="meta">
        <span class="mlabel mono">{{ t('dash.s3palette') }}</span>
        <span class="swatch" :style="{ background: base }" />
        <span class="mlabel mono">{{ t('dash.s3mood') }}</span>
        <span class="moodpill">{{ t(`mood.${wizard.mood}Name`) }}</span>
      </div>
      <button class="btn sm" type="button"><Icon name="carbon:download" /> {{ t('dash.s3dlall') }}</button>
    </div>

    <nav class="cmap" :aria-label="t('dash.s3map')">
      <span class="mlabel mono" aria-hidden="true">{{ t('dash.s3map') }}</span>
      <ul>
        <li v-for="c in components" :key="c.key">
          <a class="cmap-chip" :href="`#comp-${c.key}`" @click.prevent="jumpTo(c.key)">{{ t(`g.${c.key}`) }}</a>
        </li>
      </ul>
    </nav>

    <div class="cgrid">
      <article v-for="c in components" :id="`comp-${c.key}`" :key="c.key" class="ccard" tabindex="-1">
        <header class="c-head">
          <span class="c-name">{{ t(`g.${c.key}`) }}</span>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <code class="mono" v-html="c.tag" />
        </header>
        <div class="c-body">
          <SharedComponentRender :render="c.render" />
        </div>
        <footer class="c-foot">
          <button class="chip-btn" type="button"><Icon name="carbon:copy" /> {{ t('dash.copy') }}</button>
          <button class="chip-btn" type="button"><Icon name="carbon:code" /> {{ t('dash.code') }}</button>
          <button class="chip-btn" type="button"><Icon name="carbon:image" /> {{ t('dash.png') }}</button>
        </footer>
      </article>
    </div>
  </section>
</template>

<style scoped>
.panel {
  padding: 40px 0;
}
.p-head {
  max-width: 60ch;
  margin-bottom: 28px;
}
.kicker {
  color: var(--accent);
  font-size: 13px;
}
.p-head h2 {
  font-size: clamp(28px, 4vw, 40px);
  margin: 12px 0;
}
.sub {
  color: var(--ink-soft);
  font-size: 17px;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  border: 2px solid var(--ink);
  border-radius: 14px;
  background: var(--surface);
  padding: 14px 18px;
  margin-bottom: 24px;
  box-shadow: 4px 4px 0 var(--ink);
}
.meta {
  display: flex;
  align-items: center;
  gap: 12px;
}
.mlabel {
  font-size: 12px;
  color: var(--ink-soft);
}
.swatch {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 2px solid var(--ink);
}
.moodpill {
  font-weight: 700;
  font-size: 14px;
  padding: 5px 12px;
  border: 2px solid var(--ink);
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
}
.cmap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin-bottom: 24px;
}
.cmap ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  list-style: none;
}
.cmap-chip {
  display: inline-block;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 700;
  border: 2px solid var(--ink);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink);
  transition: 0.2s;
}
.cmap-chip:hover,
.cmap-chip:focus-visible {
  background: var(--accent);
  color: #fff;
  box-shadow: 2px 2px 0 var(--ink);
  transform: translate(-1px, -1px);
}
.cgrid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}
.ccard {
  /* Clears the sticky app header when a map link jumps here. */
  scroll-margin-top: 96px;
  display: flex;
  flex-direction: column;
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  background: var(--surface);
  overflow: hidden;
  box-shadow: 5px 5px 0 var(--ink);
}
.c-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}
.c-name {
  font-weight: 700;
  font-size: 15px;
}
.c-head code {
  font-size: 12px;
  color: var(--ink-soft);
}
.c-body {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  padding: 22px;
  background: var(--m-scene-bg, var(--bg));
}
.c-foot {
  display: flex;
  border-top: 1px solid var(--line);
}
.chip-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 0;
  border-right: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font-family: var(--body);
  font-weight: 700;
  font-size: 13px;
  padding: 11px 8px;
  cursor: pointer;
  transition: 0.2s;
}
.chip-btn:last-child {
  border-right: 0;
}
.chip-btn:hover {
  background: var(--accent);
  color: #fff;
}

/* Demos consume the --m-* tokens from assets/css/moods.css via the data-mood attribute on the section. */
@media (max-width: 920px) {
  .cgrid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 600px) {
  .cgrid {
    grid-template-columns: 1fr;
  }
}
</style>
