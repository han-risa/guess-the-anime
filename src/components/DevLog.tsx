import { Link } from 'react-router-dom'
import Background from './Background'
import CreditFooter from './CreditFooter'
import GlassCard from './GlassCard'
import { devLog, type DevLogKind } from '../data/devlog'

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/** Format an ISO `YYYY-MM-DD` without timezone drift (avoids UTC midnight shift). */
function formatDate(iso: string): string {
  const [y, mo, d] = iso.split('-').map(Number)
  return `${MONTHS[mo - 1]} ${d}, ${y}`
}

const KIND_STYLES: Record<DevLogKind, { label: string; className: string }> = {
  added: { label: 'Added', className: 'bg-emerald-400/10 text-emerald-300/90 ring-emerald-400/20' },
  fixed: { label: 'Fixed', className: 'bg-rose-400/10 text-rose-300/90 ring-rose-400/20' },
  improved: { label: 'Improved', className: 'bg-sky-400/10 text-sky-300/90 ring-sky-400/20' },
  changed: { label: 'Changed', className: 'bg-amber-400/10 text-amber-300/90 ring-amber-400/20' },
  chore: { label: 'Chore', className: 'bg-white/[0.06] text-white/50 ring-white/10' },
}

/**
 * Standalone `/devlog` page: a chronological development log. Mirrors
 * `src/data/devlog.ts` (the same source README draws from). Reuses the app's
 * glass/violet shell and is linked from the footer and README.
 */
export default function DevLog() {
  return (
    <main className="relative flex min-h-[100dvh] w-full flex-col">
      <Background />

      <div className="relative z-0 flex-1">
        <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-white/35">
                Guess the Anime
              </div>
              <div className="font-display text-xl font-semibold text-white/90">
                Dev Log
              </div>
            </div>
            <Link
              to="/"
              className="rounded-full bg-white/[0.04] px-4 py-2 text-[12px] uppercase tracking-[0.15em] text-white/50 ring-1 ring-white/10 transition-colors duration-300 hover:text-white/80"
            >
              Play
            </Link>
          </div>

          <div className="flex flex-col gap-5">
            {devLog.map((entry, i) => (
              <GlassCard key={entry.version} delay={i * 0.06}>
                <div className="p-6">
                  <div className="mb-4 flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-lg font-semibold text-white/90">
                      {entry.version}
                    </h2>
                    <span className="shrink-0 text-[11px] uppercase tracking-[0.15em] text-white/40">
                      {formatDate(entry.date)}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-3">
                    {entry.items.map((item, j) => {
                      const style = KIND_STYLES[item.kind]
                      return (
                        <li key={j} className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] ring-1 ${style.className}`}
                          >
                            {style.label}
                          </span>
                          <span className="text-[14px] leading-relaxed text-white/70">
                            {item.text}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>

      <CreditFooter />
    </main>
  )
}
