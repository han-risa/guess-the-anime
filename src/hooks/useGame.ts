import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchRound } from '../api/kitsu'
import { getSeedRound } from '../api/seed'
import type { GameMode, GameStatus, RoundData, RoundResult } from '../api/types'
import { computeRoundScore, type GuessInput } from '../utils/scoring'
import { usePersistentStats } from './usePersistentStats'

const SNAPSHOT_KEY = 'guess-the-anime:game'
export const ROUNDS_PER_GAME = 10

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

  // Persist the live game snapshot so reloads resume in-place.
  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(game))
    } catch {
      // ignore
    }
  }, [game])

  const loadRound = useCallback(async () => {
    setError(null)
    setGame((g) => ({ ...g, phase: 'loading', revealed: null }))
    try {
      const round = await fetchRound()
      setGame((g) => ({ ...g, round, phase: 'guessing', isFallback: false }))
    } catch {
      // API unreachable (e.g. MyAnimeList is flaky): serve a seed character
      // so the game never hard-fails. Surface a subtle offline notice.
      setGame((g) => ({ ...g, round: getSeedRound(), phase: 'guessing', isFallback: true }))
      setError('Live data is unavailable — showing an offline character.')
    }
  }, [])

  // Resume: if we restored a mid-game state that has no character yet, fetch one.
  // Guarded so React StrictMode's double-invoke doesn't double-fetch.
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

  const advance = useCallback(() => {
    if (game.mode === 'fixed' && game.roundsPlayed >= ROUNDS_PER_GAME) {
      endGame()
    } else {
      void loadRound()
    }
  }, [game, loadRound, endGame])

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
