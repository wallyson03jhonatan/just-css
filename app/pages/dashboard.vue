<script setup lang="ts">
const { t } = useI18n()
const wizard = useWizardStore()

definePageMeta({ layout: 'dashboard' })

useSeoMeta({
  title: () => `${t('dash.s' + wizard.step + 'name')} · Just CSS`,
  robots: 'noindex',
})
</script>

<template>
  <div class="wrap">
    <DashboardStep1PalettePanel v-show="wizard.step === 1" />
    <DashboardStep2MoodPanel v-show="wizard.step === 2" />
    <DashboardStep3ComponentsPanel v-show="wizard.step === 3" />
  </div>
</template>
