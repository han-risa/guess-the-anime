import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchRound } from '../api/kitsu'
import { getSeedRound } from '../api/seed'
import type { GameMode, GameStatus, RoundData, RoundResult } from '../api/types'
import { computeRoundScore, type GuessInput } from '../utils/scoring'
import { usePersistentStats } from './usePersistentStats'

const SNAPSHOT_KEY = 'guess-the-anime:game'
export const ROUNDS_PER_GAME = 10

/** Keep a few upcoming rounds pre-fetched so advancing never waits on a cold
 *  fetch. Kitsu rate-limits, so we top the buffer up slowly rather than all at
 *  once. */
const BUFFER_TARGET = 4
/** Refill cadence: at most one Kitsu request every ~2.5s, well under any
 *  per-second quota, to avoid 429s. */
const REFILL_INTERVAL_MS = 2500

export type RoundPhase = 'loading' | 'guessing' | 'revealed'

interface GameSnapshot {
  mode: GameMode
  status: GameStatus
  /** Running score for the current game (persisted across reloads). */
  score: number
  /** Rounds completed in the current game. */
  roundsPlayed: number
  history: RoundResult[]
  round: RoundData | null
  phase: RoundPhase
  /** Result of the current round once checked. */
  revealed: RoundResult | null
  /** True when the current round is served from cache because the API was down. */
  isFallback: boolean
  /** Set when a game ends with a score above the previous best. */
  isNewBest: boolean
}

const initialState: GameSnapshot = {
  mode: 'endless',
  status: 'menu',
  score: 0,
  roundsPlayed: 0,
  history: [],
  round: null,
  phase: 'loading',
  revealed: null,
  isFallback: false,
  isNewBest: false,
}

function readSnapshot(): GameSnapshot {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY)
    if (!raw) return initialState
    return { ...initialState, ...(JSON.parse(raw) as Partial<GameSnapshot>) }
  } catch {
    return initialState
  }
}

export function useGame() {
  const { stats, recordBest, addRounds, reset } = usePersistentStats()
  const [game, setGame] = useState<GameSnapshot>(readSnapshot)
  const [error, setError] = useState<string | null>(null)
  const didInit = useRef(false)
  /** Upcoming rounds, pre-fetched and image-warmed, drained by `advance()`. */
  const bufferRef = useRef<RoundData[]>([])
  /** The single in-flight buffer fetch (we never run more than one at a time). */
  const inflightRef = useRef<Promise<RoundData> | null>(null)
  /** Interval id for the paced buffer refill. */
  const refillTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  // Persist the live game snapshot so reloads resume in-place.
  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(game))
    } catch {
      // ignore
    }
  }, [game])

  // Warm a portrait in the browser cache so the round paints instantly when shown.
  const warmImage = (url: string) => {
    if (!url) return
    const img = new Image()
    img.src = url
  }

  // Fetch one round into the buffer if there's room and nothing is in flight.
  // Driven by a timer, so requests are naturally spaced ~REFILL_INTERVAL_MS apart.
  const tryFill = useCallback(() => {
    if (inflightRef.current || bufferRef.current.length >= BUFFER_TARGET) return
    const p = fetchRound()
    inflightRef.current = p
    p.then((round) => {
      bufferRef.current.push(round)
      warmImage(round.imageUrl)
    })
      .catch(() => {
        // Leave the buffer as-is; the next tick retries.
      })
      .finally(() => {
        inflightRef.current = null
      })
  }, [])

  const applyRound = useCallback((round: RoundData) => {
    setGame((g) => ({ ...g, round, phase: 'guessing', revealed: null, isFallback: false }))
  }, [])

  // Fetch a fresh round (first round, or fallback when the buffer is empty).
  // Returns null on failure so the caller can serve a seed character.
  const loadFresh = useCallback(async (): Promise<RoundData | null> => {
    try {
      return await fetchRound()
    } catch {
      return null
    }
  }, [])

  const loadRound = useCallback(async () => {
    setError(null)
    setGame((g) => ({ ...g, phase: 'loading', revealed: null }))
    const round = await loadFresh()
    if (round) {
      applyRound(round)
    } else {
      // API unreachable: serve a seed character so the game never hard-fails.
      setGame((g) => ({ ...g, round: getSeedRound(), phase: 'guessing', isFallback: true }))
      setError('Live data is unavailable — showing an offline character.')
    }
  }, [applyRound, loadFresh])

  // Keep the buffer topped up with a single paced request stream while playing.
  // One request every REFILL_INTERVAL_MS — never a burst — so we stay under
  // Kitsu's per-second quota and avoid 429s. React manages StrictMode safely.
  useEffect(() => {
    if (game.status !== 'playing') return
    const id = setInterval(tryFill, REFILL_INTERVAL_MS)
    refillTimer.current = id
    return () => {
      clearInterval(id)
      refillTimer.current = null
      bufferRef.current = []
      inflightRef.current = null
    }
  }, [game.status, tryFill])

  // Resume: if we restored a mid-game state that has no character yet, fetch one.
  // The refill effect above starts filling the buffer. Guarded so React
  // StrictMode's double-invoke doesn't double-fetch.
  useEffect(() => {
    if (didInit.current) return
    didInit.current = true
    if (game.status === 'playing' && !game.round) {
      void loadRound()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startGame = useCallback(
    (mode: GameMode) => {
      setError(null)
      bufferRef.current = []
      inflightRef.current = null
      setGame({ ...initialState, mode, status: 'playing' })
      void loadRound()
    },
    [loadRound],
  )

  const submitGuess = useCallback((guess: GuessInput) => {
    setGame((g) => {
      if (!g.round || g.phase !== 'guessing') return g
      const result = computeRoundScore(g.round, guess)
      return {
        ...g,
        revealed: result,
        phase: 'revealed',
        score: g.score + result.points,
        roundsPlayed: g.roundsPlayed + 1,
        history: [...g.history, result],
      }
    })
  }, [])

  const endGame = useCallback(() => {
    const isNewBest = game.score > 0 && game.score > stats.bestScore
    recordBest(game.score)
    addRounds(game.roundsPlayed)
    setGame((g) => ({ ...g, status: 'results', isNewBest }))
  }, [game, stats, recordBest, addRounds])

  const advance = useCallback(async () => {
    if (game.mode === 'fixed' && game.roundsPlayed >= ROUNDS_PER_GAME) {
      endGame()
      return
    }
    // Prefer a buffered round for an instant transition (its image is warmed).
    const buffered = bufferRef.current.shift()
    if (buffered) {
      applyRound(buffered)
      return
    }
    // Buffer empty (e.g. before the first refill landed): fetch fresh.
    setGame((g) => ({ ...g, phase: 'loading', revealed: null }))
    const round = await loadFresh()
    if (round) {
      applyRound(round)
    } else {
      setGame((g) => ({ ...g, round: getSeedRound(), phase: 'guessing', isFallback: true }))
      setError('Live data is unavailable — showing an offline character.')
    }
  }, [game, endGame, applyRound, loadFresh])

  const changeMode = useCallback(() => {
    setError(null)
    setGame({ ...initialState, status: 'menu' })
  }, [])

  return {
    game,
    error,
    stats,
    roundsPerGame: ROUNDS_PER_GAME,
    startGame,
    submitGuess,
    advance,
    endGame,
    changeMode,
    resetStats: reset,
  }
}
