<script setup lang="ts">
const { isDark, toggle } = useTheme()
</script>

<template>
  <ClientOnly>
    <button
      class="icon-btn"
      type="button"
      :aria-label="isDark ? 'Light mode' : 'Dark mode'"
      :aria-pressed="isDark"
      @click="toggle"
    >
      <Icon :name="isDark ? 'carbon:sun' : 'carbon:moon'" />
    </button>
    <template #fallback>
      <button class="icon-btn" type="button" aria-label="Theme">
        <Icon name="carbon:moon" />
      </button>
    </template>
  </ClientOnly>
</template>
