<template>
  <div class="dash-shell">
    <SharedLoadingScreen />
    <DashboardAppHeader />
    <main class="dash-main">
      <slot />
    </main>
    <DashboardBottomNav />
  </div>
</template>

<style scoped>
.dash-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.dash-main {
  flex: 1;
  padding-bottom: 96px;
}
</style>
