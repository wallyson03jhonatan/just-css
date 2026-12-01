<script setup lang="ts">
const { t } = useI18n()

const features = [
  { icon: 'carbon:color-palette', tKey: 'f1' },
  { icon: 'carbon:moon', tKey: 'f2' },
  { icon: 'carbon:checkmark-outline', tKey: 'f3' },
]
</script>

<template>
  <section id="features" class="features">
    <div class="wrap">
      <div class="sec-head">
        <span class="kicker mono">{{ t('feat.kicker') }}</span>
        <h2>{{ t('feat.title') }}</h2>
        <p class="sub">
          {{ t('feat.sub') }}
        </p>
      </div>

      <div class="grid">
        <article v-for="f in features" :key="f.tKey" class="card">
          <span class="ficon"><Icon :name="f.icon" /></span>
          <h3>{{ t(`feat.${f.tKey}t`) }}</h3>
          <p>{{ t(`feat.${f.tKey}p`) }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.features {
  padding: 72px 0;
}
.sec-head {
  text-align: center;
  margin-bottom: 48px;
}
.kicker {
  color: var(--accent);
  font-size: 13px;
}
.sec-head h2 {
  font-size: clamp(30px, 4vw, 44px);
  margin: 14px 0;
}
.sub {
  color: var(--ink-soft);
  font-size: 18px;
  max-width: 56ch;
  margin: 0 auto;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}
.card {
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  background: var(--surface);
  padding: 28px;
  box-shadow: 5px 5px 0 var(--ink);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}
.card:hover {
  transform: translate(-2px, -2px);
  box-shadow: 7px 7px 0 var(--ink);
}
.ficon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  border: 2px solid var(--ink);
  background: var(--accent);
  color: #fff;
  font-size: 26px;
  margin-bottom: 18px;
}
.card h3 {
  font-size: 22px;
  margin-bottom: 10px;
}
.card p {
  color: var(--ink-soft);
  font-size: 16px;
}
@media (max-width: 820px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
