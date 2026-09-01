<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <footer class="foot">
    <div class="wrap foot-inner">
      <div class="foot-brand">
        <SharedBrandLogo />
        <p class="tag">
          {{ t('foot.tag') }}
        </p>
      </div>

      <nav class="foot-col">
        <p class="foot-col-title">
          {{ t('foot.product') }}
        </p>
        <a href="#features">{{ t('nav.palette') }}</a>
        <a href="#moods">{{ t('nav.moods') }}</a>
        <a href="#components">{{ t('nav.components') }}</a>
      </nav>

      <div class="foot-col">
        <p class="foot-col-title">
          {{ t('foot.community') }}
        </p>
        <a href="https://github.com/wallyson03jhonatan/just-css" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/wallyson03jhonatan/" target="_blank" rel="noopener noreferrer">Linkedin</a>
      </div>
    </div>
    <div class="wrap foot-bar">
      <span class="mono">© 2026 Just CSS</span>
      <span class="mono">made with var(--love)</span>
    </div>
  </footer>
</template>

<style scoped>
.foot {
  border-top: 1px solid var(--line);
  background: var(--surface);
  margin-top: 80px;
}
.foot-inner {
  display: grid;
  grid-template-columns: 5fr 1fr 1fr;
  gap: 40px;
  padding-top: 56px;
  padding-bottom: 40px;
}
.tag {
  margin-top: 16px;
  color: var(--ink-soft);
  font-size: 15px;
  max-width: 36ch;
}
.foot-col-title {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
  margin-bottom: 14px;
}
.foot-col a {
  display: block;
  padding: 5px 0;
  font-size: 15px;
  color: var(--ink);
  transition: color 0.2s;
}
.foot-col a:hover {
  color: var(--accent);
}
.foot-bar {
  display: flex;
  justify-content: space-between;
  padding-top: 20px;
  padding-bottom: 32px;
  border-top: 1px solid var(--line);
  font-size: 13px;
  color: var(--ink-soft);
}
@media (max-width: 760px) {
  .foot-inner {
    grid-template-columns: 1fr;
  }
}
</style>
