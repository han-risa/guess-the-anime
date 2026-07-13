import { describe, expect, it } from 'vitest'
import type { RoundData } from '../api/types'
import { computeRoundScore, POINTS, isRatingValid } from './scoring'

const round: RoundData = {
  characterId: 1,
  name: 'Monkey D. Luffy',
  imageUrl: '',
  animeTitles: ['One Piece', 'One Piece Film: Red'],
  rating: 8.6,
}

describe('computeRoundScore', () => {
  it('awards full points for correct name + title + bonus', () => {
    const r = computeRoundScore(round, {
      name: 'luffy',
      title: 'One Piece',
      rating: '8.6',
    })
    expect(r.nameCorrect).toBe(true)
    expect(r.titleCorrect).toBe(true)
    expect(r.bonusCorrect).toBe(true)
    expect(r.points).toBe(POINTS.name + POINTS.title + POINTS.bonus)
  })

  it('accepts any-in-list title and a rating within ±0.4', () => {
    const r = computeRoundScore(round, {
      name: 'Monkey D. Luffy',
      title: 'film red',
      rating: '8.8', // within 0.4 of 8.6
    })
    expect(r.titleCorrect).toBe(true)
    expect(r.bonusCorrect).toBe(true)
  })

  it('treats the bonus as null (not wrong) when the anime is unrated', () => {
    const unrated: RoundData = { ...round, rating: null }
    const r = computeRoundScore(unrated, {
      name: 'Luffy',
      title: 'One Piece',
      rating: '',
    })
    expect(r.nameCorrect).toBe(true)
    expect(r.titleCorrect).toBe(true)
    expect(r.bonusCorrect).toBe(null)
    expect(r.points).toBe(POINTS.name + POINTS.title)
  })

  it('scores zero for all-wrong guesses', () => {
    const r = computeRoundScore(round, {
      name: 'Goku',
      title: 'Dragon Ball',
      rating: '2',
    })
    expect(r.points).toBe(0)
  })
})

describe('isRatingValid', () => {
  it('accepts blank input (bonus skipped)', () => {
    expect(isRatingValid('')).toBe(true)
    expect(isRatingValid('   ')).toBe(true)
  })

  it('accepts numbers within 1–10', () => {
    expect(isRatingValid('1')).toBe(true)
    expect(isRatingValid('8.6')).toBe(true)
    expect(isRatingValid('10')).toBe(true)
  })

  it('rejects out-of-range or non-numeric input', () => {
    expect(isRatingValid('0')).toBe(false)
    expect(isRatingValid('10.5')).toBe(false)
    expect(isRatingValid('-3')).toBe(false)
    expect(isRatingValid('abc')).toBe(false)
  })
})
