<script setup lang="ts">
const { t } = useI18n()
const props = withDefaults(defineProps<{ status?: string, duration?: number }>(), {
  duration: 1100,
})

const visible = ref(true)

onMounted(() => {
  setTimeout(() => {
    visible.value = false
  }, props.duration)
})
</script>

<template>
  <Transition name="jc-fade">
    <div
      v-if="visible"
      class="loading"
      role="status"
      :aria-label="t('loading.label')"
    >
      <span class="blob b1" aria-hidden="true" />
      <span class="blob b2" aria-hidden="true" />
      <span class="blob b3" aria-hidden="true" />

      <div class="stage">
        <div class="spinner" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div class="wordmark">
          <span class="dot" />Just CSS
        </div>
        <div class="track">
          <div class="fill" />
        </div>
        <div class="jc-status">
          {{ props.status ?? t('loading.status') }}<span class="load-dots" />
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.loading {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--bg);
  display: grid;
  place-items: center;
  overflow: hidden;
}

.jc-fade-leave-active {
  transition: opacity 0.45s ease;
}
.jc-fade-leave-to {
  opacity: 0;
}

/* Soft color blobs, to match the landing page. */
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
  right: 14%;
}
.blob.b2 {
  width: 300px;
  height: 300px;
  background: var(--blue);
  bottom: -90px;
  left: 8%;
  animation-delay: -4s;
}
.blob.b3 {
  width: 260px;
  height: 260px;
  background: var(--yellow);
  top: 26%;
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

.stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 34px;
  text-align: center;
}

.spinner {
  position: relative;
  width: 104px;
  height: 104px;
  animation: spin 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.spinner i {
  position: absolute;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  border: 3px solid var(--ink);
}
.spinner i:nth-child(1) {
  top: 0;
  left: 0;
  background: var(--pink);
  animation: pop 1.8s ease-in-out infinite;
}
.spinner i:nth-child(2) {
  top: 0;
  right: 0;
  background: var(--yellow);
  animation: pop 1.8s ease-in-out 0.12s infinite;
}
.spinner i:nth-child(3) {
  bottom: 0;
  left: 0;
  background: var(--blue);
  animation: pop 1.8s ease-in-out 0.36s infinite;
}
.spinner i:nth-child(4) {
  bottom: 0;
  right: 0;
  background: var(--green);
  animation: pop 1.8s ease-in-out 0.24s infinite;
}
@keyframes pop {
  0%,
  100% {
    transform: scale(1);
  }
  40% {
    transform: scale(0.62);
    border-radius: 50%;
  }
}

.wordmark {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--display);
  font-weight: 800;
  font-size: 24px;
  letter-spacing: -0.03em;
}
.wordmark .dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--accent);
}

.jc-status {
  font-family: var(--mono);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
}
.load-dots::after {
  content: '';
  animation: ellipsis 1.4s steps(4, end) infinite;
}
@keyframes ellipsis {
  0% {
    content: '';
  }
  25% {
    content: '.';
  }
  50% {
    content: '..';
  }
  75% {
    content: '...';
  }
}

.track {
  width: 220px;
  height: 8px;
  border-radius: 99px;
  border: 2px solid var(--ink);
  background: var(--surface);
  overflow: hidden;
}
.track .fill {
  height: 100%;
  width: 40%;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--pink), var(--purple), var(--blue));
  animation: slide 1.5s ease-in-out infinite;
}
@keyframes slide {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(320%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
  .spinner i {
    animation: none;
  }
  .track .fill {
    animation: none;
    width: 70%;
  }
  .load-dots::after {
    content: '…';
    animation: none;
  }
}
</style>
