import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'guess-the-anime:stats'

export interface LifetimeStats {
  /** Highest single-game score achieved. */
  bestScore: number
  /** Total rounds played across all sessions. */
  totalRounds: number
}

const DEFAULT_STATS: LifetimeStats = { bestScore: 0, totalRounds: 0 }

function readStats(): LifetimeStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATS
    const parsed = JSON.parse(raw) as Partial<LifetimeStats>
    return {
      bestScore: Number(parsed.bestScore) || 0,
      totalRounds: Number(parsed.totalRounds) || 0,
    }
  } catch {
    return DEFAULT_STATS
  }
}

/**
 * Lifetime stats persisted to localStorage: best score and cumulative
 * rounds played. Survives reloads and is independent of the live game.
 */
export function usePersistentStats() {
  const [stats, setStats] = useState<LifetimeStats>(readStats)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
    } catch {
      // Ignore write failures (private mode, quota, etc.)
    }
  }, [stats])

  const recordBest = useCallback((score: number) => {
    setStats((prev) =>
      score > prev.bestScore ? { ...prev, bestScore: score } : prev,
    )
  }, [])

  const addRounds = useCallback((n: number) => {
    setStats((prev) => ({ ...prev, totalRounds: prev.totalRounds + n }))
  }, [])

  const reset = useCallback(() => setStats(DEFAULT_STATS), [])

  return { stats, recordBest, addRounds, reset }
}
