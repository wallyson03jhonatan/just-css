<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <header class="nav">
    <div class="wrap nav-inner">
      <SharedBrandLogo />

      <nav class="links" aria-label="Primary">
        <a href="#features">{{ t('nav.palette') }}</a>
        <a href="#moods">{{ t('nav.moods') }}</a>
        <a href="#components">{{ t('nav.components') }}</a>
        <a href="#export">{{ t('nav.export') }}</a>
      </nav>

      <div class="actions">
        <SharedLangSwitch />
        <SharedThemeToggle />
        <NuxtLink :to="localePath('/dashboard')" class="btn sm">
          {{ t('nav.cta') }}
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 50;
  background: color-mix(in oklch, var(--bg) 82%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}
.nav-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 68px;
}
.links {
  display: flex;
  gap: 22px;
  margin-left: 8px;
}
.links a {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-soft);
  transition: color 0.2s;
}
.links a:hover {
  color: var(--accent);
}
.actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
@media (max-width: 860px) {
  .links {
    display: none;
  }
}
</style>
