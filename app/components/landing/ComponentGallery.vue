<script setup lang="ts">
import components from '~/mock/components.json'

const { t } = useI18n()
const featured = components.filter(c => c.landing)
</script>

<template>
  <section id="components" class="gallery">
    <div class="wrap">
      <div class="sec-head">
        <span class="kicker mono">{{ t('comp.kicker') }}</span>
        <h2>{{ t('comp.title') }}</h2>
        <p class="sub">
          {{ t('comp.sub') }}
        </p>
      </div>

      <div class="grid">
        <article v-for="c in featured" :key="c.key" class="g-card">
          <header class="g-head">
            <span class="g-name">{{ t(`g.${c.key}`) }}</span>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <code class="mono" v-html="c.tag" />
          </header>
          <div class="g-body">
            <SharedComponentRender :render="c.render" />
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.gallery {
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
  font-size: clamp(28px, 4vw, 42px);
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
.g-card {
  display: flex;
  flex-direction: column;
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  background: var(--surface);
  overflow: hidden;
  box-shadow: 5px 5px 0 var(--ink);
}
.g-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}
.g-name {
  font-weight: 700;
  font-size: 15px;
}
.g-head code {
  font-size: 12px;
  color: var(--ink-soft);
}
.g-body {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--bg);
}
@media (max-width: 880px) {
  .grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 560px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
