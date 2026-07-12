import type { LifetimeStats } from '../hooks/usePersistentStats'

interface ScoreBarProps {
  score: number
  roundsPlayed: number
  mode: 'endless' | 'fixed'
  roundsPerGame: number
  stats: LifetimeStats
  onResetStats: () => void
}

export default function ScoreBar({
  score,
  roundsPlayed,
  mode,
  roundsPerGame,
  stats,
  onResetStats,
}: ScoreBarProps) {
  const roundLabel =
    mode === 'fixed'
      ? `${Math.min(roundsPlayed, roundsPerGame)} / ${roundsPerGame}`
      : `${roundsPlayed}`

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-white/35">
          Score
        </div>
        <div className="font-display text-3xl font-semibold leading-none text-white">
          {score}
        </div>
      </div>

      <div className="text-right">
        <div className="text-[10px] uppercase tracking-[0.2em] text-white/35">
          {mode === 'fixed' ? 'Round' : 'Rounds'}
        </div>
        <div className="font-display text-3xl font-semibold leading-none text-white/90">
          {roundLabel}
        </div>
      </div>

      <button
        type="button"
        onClick={onResetStats}
        title={`Best: ${stats.bestScore} · Lifetime rounds: ${stats.totalRounds}`}
        className="group flex items-center gap-1.5 rounded-full bg-white/[0.04] px-3 py-2 text-[11px] uppercase tracking-[0.15em] text-white/45 ring-1 ring-white/10 transition-colors duration-300 hover:text-white/80"
      >
        <span className="text-amber-200/80">★</span>
        {stats.bestScore}
      </button>
    </div>
  )
}
