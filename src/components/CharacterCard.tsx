import { m } from 'framer-motion'
import { useState } from 'react'

interface CharacterCardProps {
  imageUrl: string
  name: string
  /** Served from cache because the API was unreachable. */
  isFallback?: boolean
}

export default function CharacterCard({
  imageUrl,
  name,
  isFallback = false,
}: CharacterCardProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    imageUrl ? 'loading' : 'error',
  )

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1.625rem] bg-gradient-to-br from-white/5 to-white/[0.01]">
      {/* Shimmer while loading */}
      {status === 'loading' && (
        <div className="absolute inset-0 animate-pulse bg-white/[0.04]" />
      )}

      {status === 'error' ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="text-5xl opacity-30">?</div>
          <p className="text-sm text-white/50">
            Image unavailable — still guess from the name clues!
          </p>
        </div>
      ) : (
        <m.img
          key={imageUrl}
          src={imageUrl}
          alt={`Character portrait${name ? `: ${name}` : ''}`}
          fetchPriority="high"
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: status === 'loaded' ? 1 : 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
          className="h-full w-full object-cover object-top"
        />
      )}

      {/* Soft top vignette for legibility of any overlay text */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent" />

      {isFallback && (
        <div className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-200/80 ring-1 ring-amber-200/20">
          Cached
        </div>
      )}
    </div>
  )
}
