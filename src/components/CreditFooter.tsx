import { m } from 'framer-motion'

/**
 * Subtle page footer crediting the developer and the data source (Kitsu).
 * Sits at the bottom of every screen; the Kitsu link opens in a new tab.
 */
export default function CreditFooter() {
  return (
    <m.footer
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1], delay: 0.2 }}
      className="relative z-0 px-4 pb-6 pt-2"
    >
      <div className="mx-auto w-full max-w-6xl border-t border-white/[0.06] pt-5">
        <div className="flex flex-col items-center justify-between gap-2 text-[12px] tracking-wide text-white/40 sm:flex-row">
          <span>
            Developed by{' '}
            <a
              href="https://hanrisa.my.id"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-white/70 underline-offset-4 transition-colors duration-300 hover:text-violet-200 hover:underline"
            >
              Han-Risa
            </a>
          </span>
          <span className="flex items-center gap-1.5">
            Data by{' '}
            <a
              href="https://kitsu.io"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-white/70 underline-offset-4 transition-colors duration-300 hover:text-violet-200 hover:underline"
            >
              Kitsu
            </a>
          </span>
        </div>
      </div>
    </m.footer>
  )
}
