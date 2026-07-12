import type { RoundData, RoundResult } from '../api/types'
import { isCloseMatch, matchesAny } from './matching'

/** Points awarded per field. */
export const POINTS = {
  name: 2,
  title: 2,
  bonus: 1,
} as const

/** Tolerance for the bonus MAL-score guess (0-10 scale). */
export const RATING_TOLERANCE = 1.0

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
