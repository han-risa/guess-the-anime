import type {
  KitsuAnime,
  KitsuAnimeResponse,
  KitsuIncluded,
  RoundData,
} from './types'

const BASE = 'https://kitsu.io/api/edge'

/** How many times to retry a rate-limited (429) / 5xx response. */
const MAX_RETRIES = 4
/** How many popular-anime pages to try before falling back to the seed set. */
const MAX_PAGE_ATTEMPTS = 4
/** Anime fetched per popular page; we sample characters from these. */
const PAGE_SIZE = 10
/** Only sample the top N most-popular anime so rounds stay mainstream. */
const POPULAR_POOL = 500

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms))

/** fetch() wrapper with exponential backoff for 429 / 5xx responses. */
async function fetchJson<T>(url: string): Promise<T> {
  let lastError: unknown

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url)

      if (res.status === 429 || res.status >= 500) {
        const retryAfter = Number(res.headers.get('retry-after'))
        const wait = Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : 600 * 2 ** attempt
        lastError = new Error(`HTTP ${res.status}`)
        if (attempt < MAX_RETRIES) {
          await sleep(wait)
          continue
        }
        throw lastError
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return (await res.json()) as T
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err
      lastError = err
      if (attempt < MAX_RETRIES) {
        await sleep(600 * 2 ** attempt)
        continue
      }
    }
  }

  throw lastError ?? new Error('Request failed')
}

/** Attributes that carry title info, shared by anime and included media. */
type TitledAttrs = {
  canonicalTitle?: string | null
  titles?: { en?: string | null; en_jp?: string | null } | null
}

/** Index a JSON:API `included` array by `type:id` (Kitsu types are plural). */
function indexIncluded(included: KitsuIncluded[]): Map<string, KitsuIncluded> {
  const m = new Map<string, KitsuIncluded>()
  for (const r of included) m.set(`${r.type}:${r.id}`, r)
  return m
}

/** Acceptable answers for the anime: its `canonicalTitle` plus the English
 *  (`en`) and romanized (`en_jp`) variants from the `titles` object. */
function collectTitles(attrs?: TitledAttrs): string[] {
  const out: string[] = []
  const push = (v?: string | null) => {
    if (v && v.trim() !== '') out.push(v.trim())
  }
  push(attrs?.canonicalTitle)
  const t = attrs?.titles
  if (t) {
    push(t.en)
    push(t.en_jp)
  }
  return out
}

interface AnimeCharacter {
  char: KitsuIncluded
  /** `main` / `supporting` / `background` from the mediaCharacters join record. */
  role?: string | null
}

/** Characters (with images) appearing in `anime`, resolved from a
 *  `?include=characters.character` response, each carrying its `role`. */
function charactersOfAnime(anime: KitsuAnime, included: KitsuIncluded[]): AnimeCharacter[] {
  const byId = indexIncluded(included)
  const out: AnimeCharacter[] = []

  for (const link of anime.relationships.characters.data) {
    const mc = byId.get(`mediaCharacters:${link.id}`)
    const charLink = mc?.relationships?.character?.data
    if (!charLink) continue
    const char = byId.get(`${charLink.type}:${charLink.id}`)
    if (char && char.attributes?.image?.original) {
      out.push({ char, role: mc?.attributes?.role })
    }
  }
  return out
}

/** Pick the most recognizable character available: prefer `main`, then
 *  `supporting`, falling back to any image-carrying character. Random within
 *  a tier so different characters surface across rounds. */
function pickCharacter(chars: AnimeCharacter[]): KitsuIncluded | null {
  const tier = (r?: string | null) => (r === 'main' ? 0 : r === 'supporting' ? 1 : 2)
  for (const t of [0, 1, 2]) {
    const pool = chars.filter((c) => tier(c.role) === t).map((c) => c.char)
    if (pool.length > 0) return pool[Math.floor(Math.random() * pool.length)]
  }
  return null
}

/**
 * Fetch one playable round via Kitsu, biased toward mainstream content:
 * grab a random page from the top `POPULAR_POOL` anime (by `popularityRank`),
 * pick a recognizable character from one of them. The title guess is the
 * **main/anchor anime only** (its canonical + English names) — no sequels or
 * spin-offs. A single request per round.
 */
export async function fetchRound(): Promise<RoundData> {
  for (let attempt = 0; attempt < MAX_PAGE_ATTEMPTS; attempt++) {
    const offset = Math.floor(Math.random() * Math.max(1, POPULAR_POOL - PAGE_SIZE))
    const listUrl =
      `${BASE}/anime?sort=popularityRank&page[limit]=${PAGE_SIZE}&page[offset]=${offset}` +
      `&include=characters.character`
    const list = await fetchJson<KitsuAnimeResponse>(listUrl)

    const anime = (list.data ?? []).filter((a) => (a.attributes?.canonicalTitle ?? '') !== '')
    if (anime.length === 0) continue

    // Prefer a rated anime so the bonus rating question can appear.
    const rated = anime.filter((a) => {
      const r = a.attributes?.averageRating
      return typeof r === 'number' ? true : typeof r === 'string' ? r.trim() !== '' : false
    })
    const pool = rated.length > 0 ? rated : anime
    const anchor = pool[Math.floor(Math.random() * pool.length)]

    const characters = charactersOfAnime(anchor, list.included ?? [])
    if (characters.length === 0) continue
    const character = pickCharacter(characters)
    if (!character) continue

    // Title guess = the main/anchor anime only (no sequels/spin-offs), accepting
    // its canonical + English/romanized names.
    const titles = Array.from(new Set(collectTitles(anchor.attributes)))
    if (titles.length === 0) continue

    const raw = anchor.attributes?.averageRating
    const num = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN

    return {
      characterId: Number(character.id),
      name: character.attributes?.name ?? '',
      imageUrl: character.attributes?.image?.original ?? '',
      animeTitles: titles,
      rating: Number.isFinite(num) ? num / 10 : null,
    }
  }

  throw new Error('Could not find a usable character. Please try again.')
}
