import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { RoundData, RoundResult } from '../api/types'

interface ResultPanelProps {
  round: RoundData
  result: RoundResult
}

function Field({
  label,
  correct,
  answer,
  delay,
}: {
  label: string
  correct: boolean | null
  answer: ReactNode
  delay: number
}) {
  const tone =
    correct === null
      ? 'text-white/40 ring-white/10'
      : correct
        ? 'text-emerald-300 ring-emerald-300/25'
        : 'text-rose-300 ring-rose-300/25'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1], delay }}
      className={`rounded-2xl bg-white/[0.03] px-4 py-3 ring-1 ${tone}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.2em] text-white/40">
          {label}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.15em]">
          {correct === null ? 'N/A' : correct ? 'Correct' : 'Missed'}
        </span>
      </div>
      <div className="mt-1 text-[15px] text-white/90">{answer}</div>
    </motion.div>
  )
}

export default function ResultPanel({ round, result }: ResultPanelProps) {
  const titles = round.animeTitles.slice(0, 4)
  const extra = round.animeTitles.length - titles.length

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">
        The answers
      </p>

      <Field
        label="Character"
        correct={result.nameCorrect}
        delay={0.05}
        answer={round.name}
      />

      <Field
        label="Anime"
        correct={result.titleCorrect}
        delay={0.12}
        answer={
          <span>
            {titles.join(', ')}
            {extra > 0 && (
              <span className="text-white/40"> +{extra} more</span>
            )}
          </span>
        }
      />

      {round.rating !== null && (
        <Field
          label="Rating (bonus)"
          correct={result.bonusCorrect}
          delay={0.19}
          answer={`${round.rating.toFixed(1)} / 10`}
        />
      )}

      <div className="mt-1 flex items-center justify-between rounded-2xl bg-violet-500/10 px-4 py-3 ring-1 ring-violet-400/20">
        <span className="text-[11px] uppercase tracking-[0.2em] text-violet-200/80">
          Round points
        </span>
        <span className="font-display text-2xl font-semibold text-white">
          +{result.points}
        </span>
      </div>
    </div>
  )
}
