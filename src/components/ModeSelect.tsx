import { motion } from 'framer-motion'
import GlassCard from './GlassCard'

interface ModeSelectProps {
  onSelect: (mode: 'endless' | 'fixed') => void
  roundsPerGame: number
}

interface ModeOption {
  id: 'endless' | 'fixed'
  eyebrow: string
  title: string
  desc: string
}

const MODES: ModeOption[] = [
  {
    id: 'endless',
    eyebrow: 'Mode 01',
    title: 'Endless',
    desc: 'Play as long as you like. End whenever and see your results.',
  },
  {
    id: 'fixed',
    eyebrow: 'Mode 02',
    title: 'Fixed rounds',
    desc: 'A tight 10-round sprint. Results appear automatically.',
  },
]

export default function ModeSelect({
  onSelect,
  roundsPerGame,
}: ModeSelectProps) {
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
        className="text-center"
      >
        <span className="inline-block rounded-full bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-white/40 ring-1 ring-white/10">
          Anime character quiz
        </span>
        <h1 className="mt-6 font-display text-5xl font-semibold leading-[0.95] tracking-tight text-white sm:text-7xl">
          Guess the
          <br />
          <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
            Anime
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-white/55">
          A portrait appears. Name the character, the anime, and take a swing
          at its rating. How deep is your watchlist?
        </p>
      </motion.div>

      <div className="mt-12 grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
        {MODES.map((mode, i) => (
          <GlassCard key={mode.id} delay={0.15 + i * 0.1}>
            <button
              type="button"
              onClick={() => onSelect(mode.id)}
              className="group flex h-full w-full flex-col items-start gap-4 rounded-[1.625rem] p-6 text-left transition-colors duration-300 hover:bg-white/[0.03]"
            >
              <span className="text-[10px] uppercase tracking-[0.25em] text-white/35">
                {mode.eyebrow}
              </span>
              <span className="font-display text-3xl font-semibold text-white">
                {mode.title}
              </span>
              <span className="text-[14px] leading-relaxed text-white/50">
                {mode.id === 'fixed'
                  ? mode.desc.replace('10-round', `${roundsPerGame}-round`)
                  : mode.desc}
              </span>
              <span className="mt-auto flex items-center gap-2 pt-2 text-[13px] font-medium text-violet-200/80">
                Start
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </span>
            </button>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
