/**
 * Chaves canônicas dos moods. Fonte única para o type, o mock
 * (app/mock/moods.json) e os blocos [data-mood] em assets/css/moods.css.
 */
export const MOOD_KEYS = ['minimal', 'neobrutal', 'soft', 'glass', 'terminal', 'natural'] as const

export type MoodKey = (typeof MOOD_KEYS)[number]
