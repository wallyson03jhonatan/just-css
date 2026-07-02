<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()

// keep the saved theme (data-theme) applied on the error page too
useTheme()

const is404 = computed(() => props.error?.status === 404)
// On the error page useRequestURL() resolves to Nuxt's internal /__nuxt_error
// render URL, so read the attempted path from the error payload instead.
const requestedPath = computed(() => {
  const data = props.error?.data as { path?: string } | undefined
  return data?.path || props.error?.statusText?.replace(/^Page not found:\s*/, '') || '/'
})

useSeoMeta({
  title: () => `${t(is404.value ? 'nf.title' : 'nf.titleGeneric')} · Just CSS`
})
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })

function goHome() {
  clearError({ redirect: localePath('/') })
}
function goDashboard() {
  clearError({ redirect: localePath('/dashboard') })
}
</script>

<template>
  <div class="nf">
    <span class="blob b1" aria-hidden="true" />
    <span class="blob b2" aria-hidden="true" />
    <span class="blob b3" aria-hidden="true" />

    <div class="nf-brand">
      <SharedBrandLogo />
    </div>

    <div class="stage">
      <div class="code" aria-hidden="true">
        <template v-if="is404">
          <span class="num a">4</span>
          <span class="zero"><i /><i /><i /><i /></span>
          <span class="num b">4</span>
        </template>
        <span v-else class="num a">{{ error.status }}</span>
      </div>

      <span class="eyebrow">{{ t(is404 ? 'nf.eyebrow' : 'nf.eyebrowGeneric') }}</span>
      <h1>{{ t(is404 ? 'nf.title' : 'nf.titleGeneric') }}</h1>
      <p>{{ t(is404 ? 'nf.text' : 'nf.textGeneric') }}</p>

      <div class="cta">
        <button class="btn" type="button" @click="goHome">
          <Icon name="carbon:arrow-left" /> {{ t('nf.home') }}
        </button>
        <button class="btn ghost" type="button" @click="goDashboard">
          {{ t('nf.dashboard') }}
        </button>
      </div>

      <div v-if="is404" class="path">
        {{ t('nf.requested') }} <code>{{ requestedPath }}</code>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nf {
  position: relative;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  overflow: hidden;
}

/* soft color blobs to match landing */
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.4;
  animation: float 11s ease-in-out infinite;
}
.blob.b1 {
  width: 340px;
  height: 340px;
  background: var(--pink);
  top: -80px;
  right: 12%;
}
.blob.b2 {
  width: 300px;
  height: 300px;
  background: var(--blue);
  bottom: -90px;
  left: 6%;
  animation-delay: -4s;
}
.blob.b3 {
  width: 260px;
  height: 260px;
  background: var(--yellow);
  top: 24%;
  left: -90px;
  animation-delay: -7s;
}
@keyframes float {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(18px, -26px);
  }
}

.nf-brand {
  position: fixed;
  top: 26px;
  left: 32px;
}

.stage {
  position: relative;
  text-align: center;
  max-width: 560px;
}

/* giant 404 built from the logo tiles */
.code {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 8px;
}
.code .num {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(90px, 17vw, 168px);
  line-height: 1;
  letter-spacing: -0.04em;
}
.code .num.a {
  color: var(--pink);
}
.code .num.b {
  color: var(--blue);
}
/* the middle 0 is the tumbled logo grid */
.zero {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  width: clamp(78px, 14vw, 132px);
  height: clamp(78px, 14vw, 132px);
  transform: rotate(-6deg);
  animation: tilt 5s ease-in-out infinite;
}
.zero i {
  border-radius: 15px;
  border: 3px solid var(--ink);
}
.zero i:nth-child(1) {
  background: var(--pink);
}
.zero i:nth-child(2) {
  background: var(--yellow);
}
.zero i:nth-child(3) {
  background: var(--blue);
}
.zero i:nth-child(4) {
  background: var(--green);
}
@keyframes tilt {
  0%,
  100% {
    transform: rotate(-6deg);
  }
  50% {
    transform: rotate(6deg);
  }
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 14px 0 20px;
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--accent);
  background: color-mix(in oklch, var(--accent) 14%, transparent);
  padding: 6px 13px;
  border-radius: 99px;
}
.stage h1 {
  font-family: var(--display);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.05;
  font-size: clamp(30px, 4.6vw, 44px);
}
.stage p {
  color: var(--ink-soft);
  font-size: 18px;
  margin: 16px auto 32px;
  max-width: 40ch;
}
.cta {
  display: flex;
  gap: 14px;
  justify-content: center;
  flex-wrap: wrap;
}

.path {
  margin-top: 28px;
  font-family: var(--mono);
  font-size: 12.5px;
  color: var(--ink-soft);
}
.path code {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 7px;
  padding: 3px 8px;
}

@media (prefers-reduced-motion: reduce) {
  .blob,
  .zero {
    animation: none;
  }
}
@media (max-width: 560px) {
  .nf-brand {
    left: 20px;
    top: 20px;
  }
}
</style>
