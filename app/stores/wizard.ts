import { defineStore } from 'pinia'
import type { HarmonyScheme } from '~/utils/palette'

export type MoodKey = 'minimal' | 'neobrutal' | 'soft'

/**
 * Estado compartilhado do wizard de 3 etapas (dashboard).
 * baseHue + scheme alimentam a geração OKLCH (escala, paleta e contraste).
 */
export const useWizardStore = defineStore('wizard', {
  state: () => ({
    step: 1 as 1 | 2 | 3,
    baseHue: 305,
    scheme: 'analogous' as HarmonyScheme,
    mood: 'neobrutal' as MoodKey
  }),
  getters: {
    scale: (state) => buildScale(state.baseHue),
    palette: (state) => buildPalette(state.baseHue, state.scheme),
    primary(): string {
      return this.palette.colors[0]!.css
    },
    accent(): string {
      return this.palette.colors[1]!.css
    },
    accent2(): string {
      return this.palette.colors[2]!.css
    }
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
    setScheme(s: HarmonyScheme) {
      this.scheme = s
    },
    setMood(m: MoodKey) {
      this.mood = m
    }
  }
})
