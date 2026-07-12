// ---- Kitsu API (JSON:API) response shapes (only the fields we consume) ----

interface KitsuImage {
  original?: string | null
}

/** A character as returned by /characters, with media-character links. */
export interface KitsuCharacter {
  id: string
  attributes: {
    name: string
    image?: KitsuImage | null
  }
  relationships: {
    mediaCharacters: { data: { id: string }[] }
  }
}

/** An anime as returned by /anime (popular-anime sampling). */
export interface KitsuAnime {
  id: string
  type: 'anime'
  attributes: {
    canonicalTitle?: string | null
    averageRating?: number | string | null
    /** Title variants: English (`en`), romanized (`en_jp`), native (`ja_jp`). */
    titles?: { en?: string | null; en_jp?: string | null; ja_jp?: string | null } | null
  }
  relationships: {
    /** Links to `mediaCharacters` join records (not characters directly). */
    characters: { data: { id: string; type: string }[] }
  }
}

/** Entry in the JSON:API `included` array. Kitsu uses plural `type`s
 *  (e.g. `characters`, `mediaCharacters`, `anime`). */
export interface KitsuIncluded {
  id: string
  type: string
  attributes?: {
    canonicalTitle?: string | null
    averageRating?: number | string | null
    name?: string | null
    image?: KitsuImage | null
    /** `main` | `supporting` | `background` on `mediaCharacters` records. */
    role?: string | null
    /** Title variants: English (`en`), romanized (`en_jp`), native (`ja_jp`). */
    titles?: { en?: string | null; en_jp?: string | null; ja_jp?: string | null } | null
  }
  relationships?: {
    media?: { data: { id: string; type: string } }
    /** `mediaCharacters` -> the character it belongs to. */
    character?: { data: { id: string; type: string } }
    /** anime -> its `mediaCharacters` join records. */
    characters?: { data: { id: string; type: string }[] }
  }
}

export interface KitsuCharacterResponse {
  data: KitsuCharacter[]
  included?: KitsuIncluded[]
  meta?: { count?: number }
}

export interface KitsuAnimeResponse {
  data: KitsuAnime[]
  included?: KitsuIncluded[]
  meta?: { count?: number }
}

// ---- Normalized data used by the game ----

/** Everything a single round needs to render and be scored. */
export interface RoundData {
  characterId: number
  /** Correct answer for the "character name" guess. */
  name: string
  /** Character portrait URL (empty string -> placeholder). */
  imageUrl: string
  /** Every anime the character appears in — ANY match counts for the title guess. */
  animeTitles: string[]
  /** Anime rating (0-10, Kitsu averageRating / 10) of the primary anime, or null when unrated. */
  rating: number | null
}

// ---- Game-level types ----

export type GameMode = 'endless' | 'fixed'

export type GameStatus = 'menu' | 'playing' | 'results'

export interface RoundResult {
  nameCorrect: boolean
  titleCorrect: boolean
  /** null when the anime was unrated (bonus not offered this round). */
  bonusCorrect: boolean | null
  points: number
}
