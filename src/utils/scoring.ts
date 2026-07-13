import type { RoundData, RoundResult } from '../api/types'
import { isCloseMatch, matchesAny } from './matching'

/** Points awarded per field. */
export const POINTS = {
  name: 2,
  title: 2,
  bonus: 1,
} as const

/** Tolerance for the bonus MAL-score guess: correct only within ±0.4 of the
 *  true rating on the 1–10 scale. */
export const RATING_TOLERANCE = 0.4

/**
 * Validate a bonus-rating input: blank (skipped) or a number in the 1–10
 * range. Out-of-range or non-numeric entries are rejected so the player must
 * correct them before submitting.
 */
export function isRatingValid(raw: string): boolean {
  const trimmed = raw.trim()
  if (trimmed === '') return true
  const n = Number.parseFloat(trimmed)
  return Number.isFinite(n) && n >= 1 && n <= 10
}

export interface GuessInput {
  name: string
  title: string
  /** Empty string when the player skips the bonus. */
  rating: string
}

/** Compare a player's guesses against the round's answers. */
export function computeRoundScore(
  round: RoundData,
  guess: GuessInput,
): RoundResult {
  const nameCorrect = isCloseMatch(guess.name, round.name)
  const titleCorrect = matchesAny(guess.title, round.animeTitles)

  let bonusCorrect: boolean | null = null
  if (round.rating !== null) {
    const parsed = Number.parseFloat(guess.rating)
    bonusCorrect =
      Number.isFinite(parsed) &&
      Math.abs(parsed - round.rating) <= RATING_TOLERANCE
  }

  let points = 0
  if (nameCorrect) points += POINTS.name
  if (titleCorrect) points += POINTS.title
  if (bonusCorrect) points += POINTS.bonus

  return { nameCorrect, titleCorrect, bonusCorrect, points }
}
