<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const hue = ref(305)
const scale = computed(() => buildScale(hue.value))
const contrast = computed(() => buildContrast(hue.value))
const base = computed(() => `oklch(0.6 0.19 ${hue.value})`)
</script>

<template>
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <span class="eyebrow mono">{{ t('hero.eyebrow') }}</span>
        <h1 class="hero-title">
          {{ t('hero.titleA') }}<br>
          <span class="hl">{{ t('hero.titleHl') }}</span>
        </h1>
        <p class="lead">
          {{ t('hero.lead') }}
        </p>
        <div class="hero-cta">
          <NuxtLink :to="localePath('/dashboard')" class="btn">{{ t('hero.cta1') }}</NuxtLink>
          <a href="#moods" class="btn ghost">{{ t('hero.cta2') }}</a>
        </div>
        <p class="note mono">
          {{ t('hero.note') }}
        </p>
      </div>

      <!-- Playground card -->
      <div class="play" :style="{ '--accent': base }">
        <div class="play-row">
          <label class="play-label mono">{{ t('play.step1') }}</label>
          <input
            v-model.number="hue"
            type="range"
            min="0"
            max="360"
            class="hue"
            :style="{ accentColor: base }"
            aria-label="hue"
          >
        </div>

        <div class="swatch" :style="{ background: base }" />

        <div class="play-row">
          <label class="play-label mono">{{ t('play.step2') }}</label>
        </div>
        <div class="scale">
          <span
            v-for="s in scale"
            :key="s.step"
            class="chip"
            :style="{ background: s.css }"
            :title="`${s.step} — ${s.css}`"
          />
        </div>

        <div class="contrast">
          <div
            v-for="c in contrast"
            :key="c.nameKey"
            class="cpill"
            :style="{ background: c.bg, color: c.fg }"
          >
            <span>{{ t(`play.${c.nameKey === 'text' ? 'text' : c.nameKey === 'large' ? 'large' : 'ui'}`) }}</span>
            <b>{{ c.grade }}</b>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding: 72px 0 40px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 56px;
  align-items: center;
}
.eyebrow {
  display: inline-block;
  font-size: 13px;
  color: var(--accent);
  border: 1px solid var(--line);
  background: var(--surface);
  padding: 6px 12px;
  border-radius: 999px;
}
.hero-title {
  font-size: clamp(40px, 6vw, 68px);
  margin: 22px 0 18px;
}
.hl {
  color: var(--accent);
}
.lead {
  font-size: 19px;
  color: var(--ink-soft);
  max-width: 46ch;
}
.hero-cta {
  display: flex;
  gap: 14px;
  margin: 28px 0 16px;
  flex-wrap: wrap;
}
.note {
  font-size: 13px;
  color: var(--ink-soft);
}

.play {
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  background: var(--surface);
  padding: 22px;
  box-shadow: 8px 8px 0 var(--ink);
}
.play-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.play-label {
  font-size: 12.5px;
  color: var(--ink-soft);
}
.hue {
  flex: 1;
  max-width: 60%;
}
.swatch {
  height: 84px;
  border-radius: 12px;
  border: 2px solid var(--ink);
  margin-bottom: 18px;
}
.scale {
  display: grid;
  grid-template-columns: repeat(11, 1fr);
  gap: 4px;
  margin-bottom: 18px;
}
.chip {
  aspect-ratio: 1;
  border-radius: 6px;
  border: 1px solid var(--line);
}
.contrast {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.cpill {
  border-radius: 10px;
  border: 2px solid var(--ink);
  color: #fff;
  padding: 10px 12px;
  font-size: 13px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cpill b {
  font-family: var(--mono);
  font-size: 12px;
}
@media (max-width: 880px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}
</style>
