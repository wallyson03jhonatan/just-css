<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => t('hero.titleA'),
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
