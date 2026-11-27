<script setup lang="ts">
import components from '~/mock/components.json'

const INTERVAL_MS = 5000

const { t } = useI18n()

const root = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const index = ref(0)
const playing = ref(true)

const hovered = useElementHover(root)
const { focused } = useFocusWithin(root)
const motion = usePreferredReducedMotion()

const autoplay = computed(() => playing.value && !hovered.value && !focused.value)
const current = computed(() => components[index.value]!)

function scrollToIndex() {
  const el = track.value
  el?.scrollTo?.({ left: index.value * el.clientWidth, behavior: motion.value === 'reduce' ? 'auto' : 'smooth' })
}

function goTo(i: number) {
  index.value = (i + components.length) % components.length
  scrollToIndex()
}

const { pause, resume } = useIntervalFn(() => goTo(index.value + 1), INTERVAL_MS, { immediate: false })

function restart() {
  pause()
  if (autoplay.value) resume()
}

function onDot(i: number) {
  goTo(i)
  restart()
}

// Swipe moves the track without touching `index`; resync once scrolling settles so the dots follow the user.
useScroll(track, {
  onStop: () => {
    const el = track.value
    if (!el?.clientWidth) return
    const settled = Math.min(Math.round(el.scrollLeft / el.clientWidth), components.length - 1)
    if (settled !== index.value) {
      index.value = settled
      restart()
    }
  },
})

// A resize keeps the old scrollLeft, which would leave the track between two slides.
useResizeObserver(track, scrollToIndex)

// Client-only: an interval started during SSR would never be cleared.
onMounted(() => {
  // Reduced motion starts paused instead of disabling autoplay, so the toggle still means what it says.
  watch(
    motion,
    m => {
      if (m === 'reduce') playing.value = false
    },
    { immediate: true },
  )
  watch(autoplay, on => (on ? resume() : pause()), { immediate: true })
})
</script>

<template>
  <div
    ref="root"
    class="pv-carousel"
    role="region"
    aria-roledescription="carousel"
    :aria-label="t('dash.s1carousel')"
    :data-playing="autoplay"
  >
    <div ref="track" class="pv-track" :aria-live="autoplay ? 'off' : 'polite'">
      <div
        v-for="(c, i) in components"
        :key="c.key"
        class="pv-slide"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${t('dash.s1slide', { n: i + 1, total: components.length })}: ${t(`g.${c.key}`)}`"
        :inert="i !== index"
      >
        <SharedComponentRender :render="c.render" />
      </div>
    </div>

    <div class="pv-controls">
      <button
        class="pv-toggle"
        type="button"
        :aria-label="playing ? t('dash.s1pause') : t('dash.s1play')"
        :title="playing ? t('dash.s1pause') : t('dash.s1play')"
        @click="playing = !playing"
      >
        <Icon :name="playing ? 'carbon:pause-filled' : 'carbon:play-filled-alt'" />
      </button>
      <span class="pv-name mono">{{ t(`g.${current.key}`) }}</span>
      <div class="pv-dots">
        <button
          v-for="(c, i) in components"
          :key="c.key"
          class="pv-dot"
          type="button"
          :aria-label="t('dash.s1goto', { name: t(`g.${c.key}`) })"
          :aria-current="i === index"
          @click="onDot(i)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pv-carousel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pv-track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  background: var(--bg);
  border-radius: 12px;
}
.pv-track::-webkit-scrollbar {
  display: none;
}
.pv-slide {
  flex: 0 0 100%;
  display: grid;
  place-items: center;
  min-height: 300px;
  padding: 20px;
  scroll-snap-align: start;
  scroll-snap-stop: always;
}
.pv-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
}
.pv-toggle {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 2px solid var(--ink);
  border-radius: 9px;
  background: var(--surface);
  color: var(--ink);
  box-shadow: 2px 2px 0 var(--ink);
  cursor: pointer;
}
.pv-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  color: var(--ink-soft);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pv-dots {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  margin-left: auto;
}
/* The button is the 24×24 hit area (WCAG 2.5.8); the visible dot is drawn by ::before. */
.pv-dot {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  cursor: pointer;
}
.pv-dot::before {
  content: '';
  width: 10px;
  height: 10px;
  border: 1.5px solid var(--ink);
  border-radius: 999px;
  background: var(--line);
  transition:
    width 0.25s,
    background-color 0.25s;
}
.pv-dot[aria-current='true']::before {
  width: 20px;
  background: var(--accent);
}
.pv-dot:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: -2px;
}
@media (prefers-reduced-motion: reduce) {
  .pv-dot::before {
    transition: none;
  }
}
</style>
