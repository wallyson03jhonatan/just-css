<script setup lang="ts">
import moods from '~/mock/moods.json'
import type { MoodKey } from '~/utils/moods'

const { t, locale } = useI18n()
const wizard = useWizardStore()
</script>

<template>
  <section class="panel">
    <header class="p-head">
      <span class="kicker mono">{{ t('dash.s2kicker') }}</span>
      <h2>{{ t('dash.s2title') }}</h2>
      <p class="sub">
        {{ t('dash.s2sub') }}
      </p>
    </header>

    <div class="mgrid">
      <article
        v-for="m in moods"
        :key="m.key"
        class="mcard"
        :class="{ on: wizard.mood === m.key }"
        :data-mood="m.key"
      >
        <div class="mprev">
          <span class="mp-card">
            <i class="mp-line w1" />
            <i class="mp-line w2" />
            <i class="mp-btn" />
          </span>
        </div>
        <div class="minfo">
          <h3>{{ t(`mood.${m.key}Name`) }}</h3>
          <p>{{ t(`mood.${m.key}Text`) }}</p>
          <div class="tags">
            <span
              v-for="tag in (locale === 'pt' ? m.tagsPt : m.tags)"
              :key="tag"
              class="tag-chip mono"
            >{{ tag }}</span>
          </div>
          <button
            class="btn sm"
            :class="{ ghost: wizard.mood !== m.key }"
            type="button"
            @click="wizard.setMood(m.key as MoodKey)"
          >
            {{ wizard.mood === m.key ? '✓' : t('dash.pick') }}
          </button>
        </div>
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
  margin-bottom: 32px;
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
.mgrid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}
.mcard {
  display: flex;
  flex-direction: column;
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  background: var(--surface);
  overflow: hidden;
  box-shadow: 5px 5px 0 var(--ink);
  transition: transform 0.2s, box-shadow 0.2s;
}
.mcard.on {
  box-shadow: 8px 8px 0 var(--accent);
  transform: translate(-2px, -2px);
}
.mprev {
  height: 150px;
  display: grid;
  place-items: center;
  background: var(--m-scene-bg, var(--surface-2));
  border-bottom: 1px solid var(--line);
}
/* mini preview: consumes the --m-* tokens from assets/css/moods.css
   via the card's data-mood (fallback = neobrutal look) */
.mp-card {
  width: 140px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 18px;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 10px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.mp-line {
  height: 9px;
  border-radius: 4px;
  background: var(--m-line, var(--line));
}
.mp-line.w1 {
  width: 80%;
}
.mp-line.w2 {
  width: 55%;
}
.mp-btn {
  height: 22px;
  width: 60px;
  border-radius: var(--m-btn-radius, 6px);
  border: var(--m-btn-border, 2px solid var(--ink));
  background: var(--m-btn-bg, var(--accent));
  box-shadow: var(--m-btn-shadow, none);
}
.minfo {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 20px;
}
/* anchors the button to the card's bottom regardless of text length */
.minfo .btn {
  margin-top: auto;
  align-self: flex-start;
}
.minfo h3 {
  font-size: 21px;
  margin-bottom: 8px;
}
.minfo p {
  color: var(--ink-soft);
  font-size: 15px;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 14px 0 18px;
}
.tag-chip {
  font-size: 11px;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 4px 9px;
  color: var(--ink-soft);
}
@media (max-width: 880px) {
  .mgrid {
    grid-template-columns: 1fr;
  }
}
</style>
