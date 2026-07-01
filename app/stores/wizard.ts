import { defineStore } from 'pinia'

export type MoodKey = 'minimal' | 'neobrutal' | 'soft'

/**
 * Estado compartilhado do wizard de 3 etapas (dashboard).
 * baseHue alimenta a escala OKLCH (mock visual no Sprint 0).
 */
export const useWizardStore = defineStore('wizard', {
  state: () => ({
    step: 1 as 1 | 2 | 3,
    baseHue: 305,
    mood: 'neobrutal' as MoodKey
  }),
  getters: {
    scale: (state) => buildScale(state.baseHue),
    accent: (state) => `oklch(0.60 0.19 ${state.baseHue})`,
    accent2: (state) => `oklch(0.72 0.18 ${(state.baseHue + 50) % 360})`
  },
  actions: {
    setStep(s: 1 | 2 | 3) {
      this.step = s
    },
    next() {
      if (this.step < 3) this.step++
    },
    prev() {
      if (this.step > 1) this.step--
    },
    setHue(h: number) {
      this.baseHue = h
    },
    setMood(m: MoodKey) {
      this.mood = m
    }
  }
})
