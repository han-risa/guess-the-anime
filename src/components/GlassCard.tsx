import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  innerClassName?: string
  /** Stagger delay for the entrance animation. */
  delay?: number
}

/**
 * Double-bezel (Doppelrand) container: an outer machined shell wrapping an
 * inner core with an inset highlight and a concentric radius — the signature
 * nested-glass look used for every surface in the app.
 */
export default function GlassCard({
  children,
  className = '',
  innerClassName = '',
  delay = 0,
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1], delay }}
      className={`rounded-[2rem] bg-white/[0.03] p-1.5 ring-1 ring-white/10 ${className}`}
    >
      <div
        className={`rounded-[1.625rem] bg-black/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)] ${innerClassName}`}
      >
        {children}
      </div>
    </motion.div>
  )
}
