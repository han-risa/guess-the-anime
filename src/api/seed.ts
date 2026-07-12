import type { RoundData } from './types'

/**
 * Curated fallback characters used only when the live Jikan API is
 * unreachable (it 504s whenever MyAnimeList is flaky). Keeps the game
 * playable offline. Names/titles/ratings are approximate MAL values;
 * images are intentionally omitted so the UI shows its placeholder.
 */
const SEED: Omit<RoundData, 'characterId' | 'imageUrl'>[] = [
  { name: 'Monkey D. Luffy', animeTitles: ['One Piece'], rating: 8.6 },
  { name: 'Naruto Uzumaki', animeTitles: ['Naruto', 'Naruto: Shippuden'], rating: 8.2 },
  { name: 'Sakura Haruno', animeTitles: ['Naruto', 'Naruto: Shippuden'], rating: 8.2 },
  { name: 'Son Goku', animeTitles: ['Dragon Ball', 'Dragon Ball Z'], rating: 8.7 },
  { name: 'Levi Ackerman', animeTitles: ['Shingeki no Kyojin'], rating: 8.5 },
  { name: 'Mikasa Ackerman', animeTitles: ['Shingeki no Kyojin'], rating: 8.5 },
  { name: 'Light Yagami', animeTitles: ['Death Note'], rating: 9.0 },
  { name: 'Lelouch Lamperouge', animeTitles: ['Code Geass: Hangyaku no Lelouch'], rating: 8.7 },
  { name: 'Edward Elric', animeTitles: ['Hagane no Renkinjutsushi'], rating: 8.4 },
  { name: 'Spike Spiegel', animeTitles: ['Cowboy Bebop'], rating: 8.8 },
  { name: 'Saitama', animeTitles: ['One Punch Man'], rating: 8.5 },
  { name: 'Killua Zoldyck', animeTitles: ['Hunter x Hunter (2011)'], rating: 9.0 },
  { name: 'Rintarou Okabe', animeTitles: ['Steins;Gate'], rating: 9.1 },
  { name: 'Violet Evergarden', animeTitles: ['Violet Evergarden'], rating: 8.7 },
]

/** A random seed character (used when the API is down). */
export function getSeedRound(): RoundData {
  const pick = SEED[Math.floor(Math.random() * SEED.length)]
  return {
    ...pick,
    characterId: -1,
    imageUrl: '',
  }
}

export const SEED_COUNT = SEED.length
