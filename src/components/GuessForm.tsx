import { m } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import type { RoundResult } from '../api/types'
import { isRatingValid } from '../utils/scoring'

interface GuessFormProps {
  /** When set, the round is revealed: inputs lock and correctness shows. */
  result?: RoundResult | null
  onSubmit: (guess: { name: string; title: string; rating: string }) => void
}

const inputBase =
  'w-full rounded-2xl bg-white/[0.04] px-4 py-3 text-[15px] text-white ' +
  'placeholder:text-white/30 outline-none ring-1 ring-white/10 transition ' +
  'duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus:ring-violet-400/60 ' +
  'focus:bg-white/[0.07]'

export default function GuessForm({ result, onSubmit }: GuessFormProps) {
  const [name, setName] = useState('')
  const [title, setTitle] = useState('')
  const [rating, setRating] = useState('')
  const [ratingError, setRatingError] = useState(false)
  const revealed = Boolean(result)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (revealed) return
    // The rating must be blank or a 1–10 number; block submission otherwise.
    if (!isRatingValid(rating)) {
      setRatingError(true)
      return
    }
    // Trim text fields so stray whitespace can't cause a mismatch.
    onSubmit({ name: name.trim(), title: title.trim(), rating: rating.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-white/40">
          Character name
        </label>
        <input
          className={inputBase}
          placeholder="e.g. Monkey D. Luffy"
          value={name}
          disabled={revealed}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-white/40">
          Anime title
        </label>
        <input
          className={inputBase}
          placeholder="name any anime they appear in"
          value={title}
          disabled={revealed}
          onChange={(e) => setTitle(e.target.value)}
          autoComplete="off"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-[11px] uppercase tracking-[0.2em] text-white/40">
            Rating
          </label>
          <span className="rounded-full bg-violet-400/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] text-violet-200/80">
            Bonus
          </span>
        </div>
        <input
          type="number"
          step="0.1"
          min="1"
          max="10"
          maxLength={5}
          className={`${inputBase} [appearance:textfield] ${ratingError ? 'ring-rose-400/60' : ''}`}
          placeholder="MAL score 1-10 (optional)"
          value={rating}
          disabled={revealed}
          onChange={(e) => {
            setRating(e.target.value)
            if (ratingError) setRatingError(false)
          }}
          onBlur={(e) => setRatingError(!isRatingValid(e.target.value))}
        />
        {ratingError && (
          <p className="mt-1.5 text-[11px] text-rose-300/80">
            Enter a score from 1 to 10, or leave it blank.
          </p>
        )}
      </div>

      {!revealed && (
        <m.button
          type="submit"
          whileHover={{ scale: 1.0 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
          className="group mt-1 flex items-center justify-between gap-3 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-black transition-colors duration-300 hover:bg-white/90"
        >
          Check answers
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </m.button>
      )}
    </form>
  )
}
