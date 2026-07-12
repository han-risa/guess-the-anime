import { motion } from 'framer-motion'
import type { GameMode, RoundResult } from '../api/types'
import type { LifetimeStats } from '../hooks/usePersistentStats'
import GlassCard from './GlassCard'

interface ResultsScreenProps {
  mode: GameMode
  score: number
  roundsPlayed: number
  history: RoundResult[]
  stats: LifetimeStats
  isNewBest: boolean
  onPlayAgain: () => void
  onChangeMode: () => void
}

function Stat({
  label,
  value,
  sub,
  delay,
}: {
  label: string
  value: string
  sub?: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1], delay }}
      className="rounded-2xl bg-white/[0.03] px-4 py-4 ring-1 ring-white/10"
    >
      <div className="text-[10px] uppercase tracking-[0.2em] text-white/35">
        {label}
      </div>
      <div className="mt-1 font-display text-3xl font-semibold text-white">
        {value}
      </div>
      {sub && <div className="text-[12px] text-white/45">{sub}</div>}
    </motion.div>
  )
}

export default function ResultsScreen({
  mode,
  score,
  roundsPlayed,
  history,
  stats,
  isNewBest,
  onPlayAgain,
  onChangeMode,
}: ResultsScreenProps) {
  const total = history.length || 1
  const nameHits = history.filter((r) => r.nameCorrect).length
  const titleHits = history.filter((r) => r.titleCorrect).length
  const bonusRounds = history.filter((r) => r.bonusCorrect !== null).length
  const bonusHits = history.filter((r) => r.bonusCorrect === true).length

  const pct = (hits: number) =>
    `${Math.round((hits / total) * 100)}%`

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col items-center justify-center px-4 py-12">
      <GlassCard className="w-full" innerClassName="p-8 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
          className="text-center"
        >
          <span className="inline-block rounded-full bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-white/40 ring-1 ring-white/10">
            {mode === 'fixed' ? 'Run complete' : 'Game over'}
          </span>
          {isNewBest && (
            <div className="mt-4 text-[12px] uppercase tracking-[0.25em] text-amber-200/90">
              ★ New best score
            </div>
          )}
          <div className="mt-4 font-display text-7xl font-semibold leading-none text-white">
            {score}
          </div>
          <div className="mt-2 text-[14px] text-white/45">
            over {roundsPlayed} round{roundsPlayed === 1 ? '' : 's'}
          </div>
        </motion.div>

        <div className="mt-10 grid grid-cols-3 gap-3">
          <Stat label="Name" value={pct(nameHits)} sub={`${nameHits}/${total}`} delay={0.1} />
          <Stat label="Anime" value={pct(titleHits)} sub={`${titleHits}/${total}`} delay={0.18} />
          <Stat
            label="Bonus"
            value={bonusRounds ? pct(bonusHits) : '—'}
            sub={bonusRounds ? `${bonusHits}/${bonusRounds}` : 'n/a'}
            delay={0.26}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <motion.button
            type="button"
            onClick={onPlayAgain}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="group flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-black transition-colors duration-300 hover:bg-white/90"
          >
            Play again
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </motion.button>
          <button
            type="button"
            onClick={onChangeMode}
            className="rounded-full bg-white/[0.04] px-6 py-3.5 text-[15px] font-medium text-white/70 ring-1 ring-white/10 transition-colors duration-300 hover:text-white"
          >
            Change mode
          </button>
        </div>

        <div className="mt-6 text-center text-[12px] text-white/35">
          Best score <span className="text-amber-200/80">{stats.bestScore}</span> ·{' '}
          {stats.totalRounds} rounds played all-time
        </div>
      </GlassCard>
    </div>
  )
}
