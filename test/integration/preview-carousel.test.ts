import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PreviewCarousel from '~/components/dashboard/step1/PreviewCarousel.vue'
import components from '~/mock/components.json'

const activeDot = (w: VueWrapper) => w.findAll('.pv-dot').findIndex(d => d.attributes('aria-current') === 'true')
const liveSlides = (w: VueWrapper) =>
  w.findAll('.pv-slide').flatMap((s, i) => (s.attributes('inert') === undefined ? [i] : []))

const { motion } = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return { motion: ref<'reduce' | 'no-preference'>('no-preference') }
})
mockNuxtImport('usePreferredReducedMotion', () => () => motion)

async function tick(ms = 5000) {
  vi.advanceTimersByTime(ms)
  await nextTick()
}

describe('step 1 preview carousel', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    motion.value = 'no-preference'
    useWizardStore().$reset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders one slide and one dot per gallery component', async () => {
    const wrapper = await mountSuspended(PreviewCarousel)

    expect(wrapper.findAll('.pv-slide')).toHaveLength(components.length)
    expect(wrapper.findAll('.pv-dot')).toHaveLength(components.length)
    for (const sel of [
      '.r-alert',
      '.r-progress progress',
      '.r-tabs',
      '.r-accordion details',
      '.r-pricing',
      '.r-nav',
      '.r-chart',
      '.r-spinners',
      '.r-skeleton',
      '.r-dp',
      '.r-attach',
    ]) {
      expect(wrapper.find(sel).exists(), sel).toBe(true)
    }
  })

  it('advances every 5s, keeps only the current slide interactive and wraps around', async () => {
    const wrapper = await mountSuspended(PreviewCarousel)

    expect(activeDot(wrapper)).toBe(0)
    expect(liveSlides(wrapper)).toEqual([0])

    await tick(4999)
    expect(activeDot(wrapper)).toBe(0)

    await tick(1)
    expect(activeDot(wrapper)).toBe(1)
    expect(liveSlides(wrapper)).toEqual([1])
    expect(wrapper.find('.pv-name').text()).toBe(useNuxtApp().$i18n.t(`g.${components[1]!.key}`))

    for (let i = 2; i < components.length; i++) await tick()
    expect(activeDot(wrapper)).toBe(components.length - 1)

    await tick()
    expect(activeDot(wrapper)).toBe(0)
  })

  it('pauses while hovered and resumes on leave', async () => {
    const wrapper = await mountSuspended(PreviewCarousel)
    const root = wrapper.find('.pv-carousel')

    await root.trigger('mouseenter')
    expect(root.attributes('data-playing')).toBe('false')
    expect(wrapper.find('.pv-track').attributes('aria-live')).toBe('polite')
    await tick(15000)
    expect(activeDot(wrapper)).toBe(0)

    await root.trigger('mouseleave')
    expect(root.attributes('data-playing')).toBe('true')
    expect(wrapper.find('.pv-track').attributes('aria-live')).toBe('off')
    await tick()
    expect(activeDot(wrapper)).toBe(1)
  })

  it('the toggle button stops and restarts autoplay', async () => {
    const wrapper = await mountSuspended(PreviewCarousel)
    const toggle = wrapper.find('.pv-toggle')
    const pauseLabel = toggle.attributes('aria-label')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-label')).not.toBe(pauseLabel)
    await tick(15000)
    expect(activeDot(wrapper)).toBe(0)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-label')).toBe(pauseLabel)
    await tick()
    expect(activeDot(wrapper)).toBe(1)
  })

  it('reduced motion starts paused, and the toggle can still opt in', async () => {
    motion.value = 'reduce'
    const wrapper = await mountSuspended(PreviewCarousel)
    const toggle = wrapper.find('.pv-toggle')
    const resumeLabel = toggle.attributes('aria-label')

    expect(wrapper.find('.pv-carousel').attributes('data-playing')).toBe('false')
    await tick(15000)
    expect(activeDot(wrapper)).toBe(0)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-label')).not.toBe(resumeLabel)
    await tick()
    expect(activeDot(wrapper)).toBe(1)
  })

  it('a dot jumps straight to its slide and the countdown restarts from there', async () => {
    const wrapper = await mountSuspended(PreviewCarousel)

    await tick(3000)
    await wrapper.findAll('.pv-dot')[4]!.trigger('click')
    expect(activeDot(wrapper)).toBe(4)
    expect(liveSlides(wrapper)).toEqual([4])

    await tick(3000)
    expect(activeDot(wrapper)).toBe(4)
    await tick(2000)
    expect(activeDot(wrapper)).toBe(5)
  })
})
