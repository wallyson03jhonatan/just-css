<script setup lang="ts">
import moods from '~/mock/moods.json'
const { t, locale } = useI18n()

const active = ref<string>('neobrutal')
const current = computed(() => moods.find((m) => m.key === active.value) ?? moods[0])
const tags = computed(() => (locale.value === 'pt' ? current.value.tagsPt : current.value.tags))
</script>

<template>
  <section id="moods" class="moods">
    <div class="wrap">
      <div class="sec-head">
        <span class="kicker mono">{{ t('mood.kicker') }}</span>
        <h2>{{ t('mood.title') }}</h2>
        <p class="sub">{{ t('mood.sub') }}</p>
      </div>

      <div class="tabs">
        <button
          v-for="m in moods"
          :key="m.key"
          class="tab"
          :aria-pressed="active === m.key"
          @click="active = m.key"
        >
          {{ t(`mood.${m.key}`) }}
        </button>
      </div>

      <div class="mood-grid">
        <div class="mood-copy">
          <h3>{{ t(`mood.${current.key}Name`) }}</h3>
          <p>{{ t(`mood.${current.key}Text`) }}</p>
          <div class="tags">
            <span v-for="tag in tags" :key="tag" class="tag-chip mono">{{ tag }}</span>
          </div>
        </div>

        <!-- Preview re-stylable card -->
        <div class="preview" :data-mood="current.key">
          <div class="pv-card">
            <h4>{{ t('pv.title') }}</h4>
            <p class="pv-sub">{{ t('pv.sub') }}</p>
            <label class="pv-field">{{ t('pv.email') }}<input type="email" disabled ></label>
            <label class="pv-field">{{ t('pv.pass') }}<input type="password" disabled ></label>
            <button class="pv-btn" type="button">{{ t('pv.btn') }}</button>
            <p class="pv-meta">{{ t('pv.meta') }} <a href="#">{{ t('pv.link') }}</a></p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.moods {
  padding: 72px 0;
  background: var(--surface-2);
  border-block: 1px solid var(--line);
}
.sec-head {
  text-align: center;
  margin-bottom: 36px;
}
.kicker {
  color: var(--accent);
  font-size: 13px;
}
.sec-head h2 {
  font-size: clamp(28px, 4vw, 42px);
  margin: 14px 0;
}
.sub {
  color: var(--ink-soft);
  font-size: 18px;
  max-width: 56ch;
  margin: 0 auto;
}
.tabs {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 40px;
  flex-wrap: wrap;
}
.tab {
  border: 2px solid var(--ink);
  background: var(--surface);
  color: var(--ink);
  font-weight: 700;
  font-size: 15px;
  padding: 9px 18px;
  border-radius: 999px;
  cursor: pointer;
  transition: 0.2s;
}
.tab[aria-pressed='true'] {
  background: var(--accent);
  color: #fff;
}
.mood-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: center;
}
.mood-copy h3 {
  font-size: 30px;
  margin-bottom: 14px;
}
.mood-copy p {
  color: var(--ink-soft);
  font-size: 17px;
  max-width: 42ch;
}
.tags {
  display: flex;
  gap: 8px;
  margin-top: 20px;
  flex-wrap: wrap;
}
.tag-chip {
  font-size: 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 5px 11px;
  color: var(--ink-soft);
}

/* ---- preview card base ---- */
.preview {
  display: grid;
  place-items: center;
}
.pv-card {
  width: 100%;
  max-width: 360px;
  background: var(--surface);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pv-card h4 {
  font-size: 22px;
}
.pv-sub,
.pv-meta {
  color: var(--ink-soft);
  font-size: 14px;
}
.pv-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
}
.pv-field input {
  padding: 10px 12px;
  font-size: 15px;
  background: var(--bg);
  color: var(--ink);
}
.pv-btn {
  margin-top: 6px;
  padding: 11px;
  font-weight: 700;
  font-size: 15px;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
}
.pv-meta a {
  color: var(--accent);
  font-weight: 700;
}

/* ---- mood: minimal ---- */
[data-mood='minimal'] .pv-card {
  border: 1px solid var(--line);
  border-radius: 14px;
}
[data-mood='minimal'] .pv-field input,
[data-mood='minimal'] .pv-btn {
  border: 1px solid var(--line);
  border-radius: 9px;
}

/* ---- mood: neobrutal ---- */
[data-mood='neobrutal'] .pv-card {
  border: 2.5px solid var(--ink);
  border-radius: 16px;
  box-shadow: 7px 7px 0 var(--ink);
}
[data-mood='neobrutal'] .pv-field input,
[data-mood='neobrutal'] .pv-btn {
  border: 2px solid var(--ink);
  border-radius: 8px;
}
[data-mood='neobrutal'] .pv-btn {
  box-shadow: 3px 3px 0 var(--ink);
}

/* ---- mood: soft ---- */
[data-mood='soft'] .pv-card {
  border: none;
  border-radius: 22px;
  box-shadow: 12px 12px 28px color-mix(in oklch, var(--ink) 16%, transparent),
    -10px -10px 24px color-mix(in oklch, var(--bg) 70%, white);
}
[data-mood='soft'] .pv-field input {
  border: none;
  border-radius: 12px;
  box-shadow: inset 3px 3px 7px color-mix(in oklch, var(--ink) 12%, transparent);
}
[data-mood='soft'] .pv-btn {
  border: none;
  border-radius: 14px;
  box-shadow: 5px 5px 12px color-mix(in oklch, var(--accent) 45%, transparent);
}

@media (max-width: 820px) {
  .mood-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}
</style>
