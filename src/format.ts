import type { Outcome } from '@/engine/tictactoe'

export const percent = (ratio: number): string => `${Math.round(ratio * 100)}%`

export const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`

export const outcomeLabel = (outcome: Outcome): string => (outcome === 'draw' ? 'Draw' : `${outcome} wins`)

/** Scores move by halves, so one decimal is only needed for draws. */
export const score = (value: number): string => (Number.isInteger(value) ? String(value) : value.toFixed(1))
