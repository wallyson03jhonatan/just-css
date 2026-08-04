/**
 * Canonical mood keys. Single source for the type, the mock
 * (app/mock/moods.json) and the [data-mood] blocks in assets/css/moods.css.
 */
export const MOOD_KEYS = ['minimal', 'neobrutal', 'soft', 'glass', 'terminal', 'natural'] as const

export type MoodKey = (typeof MOOD_KEYS)[number]
