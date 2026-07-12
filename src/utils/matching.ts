/**
 * Normalize a guess/answer for tolerant comparison:
 * lowercase, strip accents, remove punctuation, collapse whitespace.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics (combining marks)
    .replace(/[^a-z0-9\s]/g, ' ') // punctuation -> space
    .replace(/\s+/g, ' ')
    .trim()
}

/** Classic Levenshtein edit distance. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  let curr = new Array<number>(b.length + 1)

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(
        prev[j] + 1, // deletion
        curr[j - 1] + 1, // insertion
        prev[j - 1] + cost, // substitution
      )
    }
    ;[prev, curr] = [curr, prev]
  }
  return prev[b.length]
}

/**
 * Fuzzy match a guess against a single correct answer.
 * Accepts exact-normalized equality, meaningful substring containment,
 * or a small edit distance scaled to the answer length (handles typos).
 */
export function isCloseMatch(guess: string, answer: string): boolean {
  const g = normalize(guess)
  const a = normalize(answer)
  if (!g || !a) return false
  if (g === a) return true

  // Substring, but only if the guess is substantial (avoids "a" matching everything).
  if (g.length >= 3 && (a.includes(g) || g.includes(a))) return true

  // Typo tolerance: allow ~15% of the answer length in edits (min 1, max 3).
  const tolerance = Math.min(3, Math.max(1, Math.floor(a.length * 0.15)))
  return levenshtein(g, a) <= tolerance
}

/** True if the guess matches ANY of the accepted answers. */
export function matchesAny(guess: string, answers: string[]): boolean {
  return answers.some((answer) => isCloseMatch(guess, answer))
}
