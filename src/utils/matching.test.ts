import { describe, expect, it } from 'vitest'
import { isCloseMatch, matchesAny, normalize } from './matching'

describe('normalize', () => {
  it('lowercases, strips punctuation and collapses whitespace', () => {
    expect(normalize('  Monkey  D.  LUFFY!! ')).toBe('monkey d luffy')
  })
  it('strips diacritics', () => {
    expect(normalize('Sōsuke Aizen')).toBe('sosuke aizen')
  })
})

describe('isCloseMatch', () => {
  it('accepts exact matches', () => {
    expect(isCloseMatch('Luffy', 'Monkey D. Luffy')).toBe(true)
  })
  it('accepts a substantial substring', () => {
    expect(isCloseMatch('One Piece', 'One Piece')).toBe(true)
    expect(isCloseMatch('Cowboy', 'Cowboy Bebop')).toBe(true)
  })
  it('tolerates small typos', () => {
    expect(isCloseMatch('Luffi', 'Luffy')).toBe(true)
    expect(isCloseMatch('Naruto Uzumaki', 'Naruto Uzumauki')).toBe(true)
  })
  it('rejects clearly wrong answers', () => {
    expect(isCloseMatch('Goku', 'Monkey D. Luffy')).toBe(false)
    expect(isCloseMatch('a', 'One Piece')).toBe(false) // too-short substring
  })
})

describe('matchesAny', () => {
  it('matches if the guess hits ANY accepted answer', () => {
    const titles = ['Naruto', 'Naruto: Shippuden']
    expect(matchesAny('shippuden', titles)).toBe(true)
    expect(matchesAny('Dragon Ball', titles)).toBe(false)
  })
})
