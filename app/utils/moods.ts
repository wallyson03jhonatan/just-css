// Single source for the type, the mock (mock/moods.json) and [data-mood] blocks in moods.css — keep the three in sync.
export const MOOD_KEYS = ['minimal', 'neobrutal', 'soft', 'glass', 'terminal', 'natural'] as const

export type MoodKey = (typeof MOOD_KEYS)[number]
