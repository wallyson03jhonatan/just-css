<script setup lang="ts">
const { t } = useI18n()
const wizard = useWizardStore()
</script>

<template>
  <nav class="bnav">
    <div class="wrap bnav-inner">
      <button
        class="btn ghost"
        type="button"
        :disabled="wizard.step === 1"
        @click="wizard.prev()"
      >
        ← {{ t('dash.back') }}
      </button>
      <span class="prog mono">{{ wizard.step }} / 3</span>
      <button
        class="btn"
        type="button"
        :disabled="wizard.step === 3"
        @click="wizard.next()"
      >
        {{ t('dash.next') }} →
      </button>
    </div>
  </nav>
</template>

<style scoped>
.bnav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
  background: color-mix(in oklch, var(--bg) 88%, transparent);
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--line);
}
.bnav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 76px;
}
.prog {
  font-size: 14px;
  color: var(--ink-soft);
}
</style>
