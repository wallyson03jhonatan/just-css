<script setup lang="ts">
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
</script>

<template>
  <div class="seg" role="group" aria-label="Language">
    <NuxtLink
      v-for="l in locales"
      :key="l.code"
      :to="switchLocalePath(l.code)"
      class="seg-link"
      :aria-label="`Switch language to ${l.name}`"
      :aria-current="locale === l.code ? 'true' : undefined"
    >
      {{ l.code.toUpperCase() }}
    </NuxtLink>
  </div>
</template>

<style scoped>
.seg-link {
  display: grid;
  place-items: center;
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 700;
  padding: 0 12px;
  height: 40px;
  transition: 0.2s;
}
.seg-link[aria-current='true'] {
  background: var(--accent);
  color: #fff;
}
</style>
