<script setup lang="ts">
const { t } = useI18n()
const wizard = useWizardStore()

const steps = [1, 2, 3] as const
</script>

<template>
  <header class="dh">
    <div class="wrap dh-inner">
      <SharedBrandLogo />

      <ol class="stepper" :aria-label="t('dash.step')">
        <li v-for="n in steps" :key="n" class="step" :class="{ active: wizard.step === n, done: wizard.step > n }">
          <button type="button" @click="wizard.setStep(n)">
            <span class="dot">{{ n }}</span>
            <span class="lbl">{{ t(`dash.s${n}name`) }}</span>
          </button>
        </li>
      </ol>

      <div class="dh-actions">
        <SharedLangSwitch />
        <SharedThemeToggle />
      </div>
    </div>
  </header>
</template>

<style scoped>
.dh {
  position: sticky;
  top: 0;
  z-index: 50;
  background: color-mix(in oklch, var(--bg) 85%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}
.dh-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 70px;
}
.stepper {
  display: flex;
  gap: 8px;
  list-style: none;
  margin: 0 auto;
}
.step button {
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 999px;
  padding: 6px 14px 6px 6px;
  cursor: pointer;
  color: var(--ink-soft);
  transition: 0.2s;
}
.step .dot {
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--surface-2);
  border: 1px solid var(--line);
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
}
.step .lbl {
  font-size: 14px;
  font-weight: 700;
}
.step.active button {
  border-color: var(--ink);
  color: var(--ink);
  box-shadow: 3px 3px 0 var(--ink);
}
.step.active .dot {
  background: var(--accent);
  color: #fff;
  border-color: var(--ink);
}
.step.done .dot {
  background: var(--ink);
  color: var(--bg);
  border-color: var(--ink);
}
.dh-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
@media (max-width: 920px) {
  .step .lbl {
    display: none;
  }
}
</style>
