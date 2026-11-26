<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <section class="final">
    <div class="wrap final-inner">
      <h2>
        {{ t('final.titleA') }}<br />
        <span class="hl">{{ t('final.titleB') }}</span>
      </h2>
      <p class="sub">
        {{ t('final.sub') }}
      </p>
      <NuxtLink :to="localePath('/dashboard')" class="btn big">{{ t('final.cta') }}</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.final {
  padding: 96px 0;
}
.final-inner {
  text-align: center;
  border: 3px solid var(--ink);
  border-radius: 28px;
  padding: 64px 32px;
  background: var(--surface);
  box-shadow: 12px 12px 0 var(--ink);
}
.final-inner h2 {
  font-size: clamp(32px, 5vw, 56px);
}
.hl {
  color: var(--accent);
}
.sub {
  color: var(--ink-soft);
  font-size: 19px;
  margin: 20px auto 32px;
  max-width: 48ch;
}
.btn.big {
  font-size: 17px;
  padding: 15px 28px;
  border-radius: 14px;
}
</style>
