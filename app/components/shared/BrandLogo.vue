<script setup lang="ts">
withDefaults(defineProps<{ to?: string }>(), { to: '/' })
const localePath = useLocalePath()
</script>

<template>
  <NuxtLink :to="localePath(to)" class="brand" aria-label="Just CSS">
    <span class="dots" aria-hidden="true">
      <i style="background: var(--pink)" />
      <i style="background: var(--orange)" />
      <i style="background: var(--green)" />
      <i style="background: var(--blue)" />
    </span>
    <span class="brand-name">Just <span class="hl">CSS</span></span>
  </NuxtLink>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 20px;
  letter-spacing: -0.02em;
}
.dots {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3px;
}
.dots i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid var(--ink);
}
.hl {
  color: var(--accent);
}
</style>
