<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => `Just CSS — ${t('hero.titleHl')}`,
  description: () => t('hero.lead'),
  ogTitle: 'Just CSS',
  ogDescription: () => t('hero.lead'),
})
</script>

<template>
  <div>
    <LandingHeroSection />
    <LandingFeatureGrid />
    <LandingMoodSystem />
    <LandingComponentGallery />
    <LandingExportSection />
    <LandingFinalCta />
  </div>
</template>
