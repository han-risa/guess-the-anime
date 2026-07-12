import { describe, expect, it } from 'vitest'
import type { RoundData } from '../api/types'
import { computeRoundScore, POINTS } from './scoring'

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

  it('accepts any-in-list title and a near rating (±1.0)', () => {
    const r = computeRoundScore(round, {
      name: 'Monkey D. Luffy',
      title: 'film red',
      rating: '9.4', // within 1.0 of 8.6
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
