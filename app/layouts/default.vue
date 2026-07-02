<template>
  <div class="site">
    <SharedLoadingScreen />
    <LandingTheNav />
    <main>
      <slot />
    </main>
    <LandingTheFooter />
  </div>
</template>

<style scoped>
.site {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
main {
  flex: 1;
}
</style>
