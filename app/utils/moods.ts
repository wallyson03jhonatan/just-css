export const MOOD_KEYS = ['minimal', 'neobrutal', 'soft', 'glass', 'terminal', 'natural'] as const

export type MoodKey = (typeof MOOD_KEYS)[number]
