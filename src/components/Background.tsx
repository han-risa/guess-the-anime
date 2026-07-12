import { motion } from 'framer-motion'

/**
 * Fixed, full-bleed "Ethereal Glass" backdrop: OLED black with slow-drifting
 * radial glow orbs (violet / emerald / cyan) and a faint film-grain overlay.
 * pointer-events-none + fixed so it never repaints on scroll or blocks input.
 */
export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      {/* Glow orbs */}
      <motion.div
        aria-hidden
        className="absolute -left-32 -top-40 h-[42rem] w-[42rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(139,92,246,0.35), transparent 60%)',
          filter: 'blur(60px)',
        }}
        animate={{ x: [0, 40, -20, 0], y: [0, 30, -10, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute -right-40 top-1/4 h-[38rem] w-[38rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(16,185,129,0.28), transparent 60%)',
          filter: 'blur(60px)',
        }}
        animate={{ x: [0, -30, 20, 0], y: [0, -20, 25, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute bottom-[-12rem] left-1/3 h-[40rem] w-[40rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(34,211,238,0.22), transparent 60%)',
          filter: 'blur(60px)',
        }}
        animate={{ x: [0, 25, -25, 0], y: [0, -15, 15, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Film-grain overlay */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  )
}
