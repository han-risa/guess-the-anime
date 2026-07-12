import { motion } from 'framer-motion'
import { useGame, type RoundPhase } from '../hooks/useGame'
import Background from './Background'
import CharacterCard from './CharacterCard'
import CreditFooter from './CreditFooter'
import GlassCard from './GlassCard'
import GuessForm from './GuessForm'
import ModeSelect from './ModeSelect'
import ResultPanel from './ResultPanel'
import ResultsScreen from './ResultsScreen'
import ScoreBar from './ScoreBar'

function Spinner() {
  return (
    <div className="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-violet-300" />
      <p className="text-[13px] uppercase tracking-[0.2em] text-white/40">
        Loading character
      </p>
    </div>
  )
}

function ActionButton({
  label,
  onClick,
  variant = 'primary',
}: {
  label: string
  onClick: () => void
  variant?: 'primary' | 'ghost'
}) {
  if (variant === 'ghost') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="rounded-full bg-white/[0.04] px-6 py-3.5 text-[15px] font-medium text-white/70 ring-1 ring-white/10 transition-colors duration-300 hover:text-white"
      >
        {label}
      </button>
    )
  }
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
      className="group flex flex-1 items-center justify-between gap-3 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-black transition-colors duration-300 hover:bg-white/90"
    >
      {label}
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </motion.button>
  )
}

export default function GameBoard() {
  const {
    game,
    error,
    stats,
    roundsPerGame,
    startGame,
    submitGuess,
    advance,
    endGame,
    changeMode,
    resetStats,
  } = useGame()

  const phase: RoundPhase = game.phase
  const isFixedLastRound =
    game.mode === 'fixed' && game.roundsPlayed >= roundsPerGame

  const renderBody = () => {
    if (game.status === 'menu') {
      return <ModeSelect onSelect={startGame} roundsPerGame={roundsPerGame} />
    }

    if (game.status === 'results') {
      return (
        <ResultsScreen
          mode={game.mode}
          score={game.score}
          roundsPlayed={game.roundsPlayed}
          history={game.history}
          stats={stats}
          isNewBest={game.isNewBest}
          onPlayAgain={() => startGame(game.mode)}
          onChangeMode={changeMode}
        />
      )
    }

    // ---- Playing ----
    const round = game.round

    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/35">
              Guess the Anime
            </div>
            <div className="font-display text-xl font-semibold text-white/90">
              {game.mode === 'fixed' ? 'Fixed rounds' : 'Endless'}
            </div>
          </div>
          <button
            type="button"
            onClick={changeMode}
            className="rounded-full bg-white/[0.04] px-4 py-2 text-[12px] uppercase tracking-[0.15em] text-white/50 ring-1 ring-white/10 transition-colors duration-300 hover:text-white/80"
          >
            Menu
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Image — asymmetrical bento, large */}
          <div className="lg:col-span-7 xl:col-span-8">
            <GlassCard>
              {!round || phase === 'loading' ? (
                <div className="p-2">
                  <Spinner />
                </div>
              ) : (
                <div className="p-2">
                  <CharacterCard
                    imageUrl={round.imageUrl}
                    name={round.name}
                    isFallback={game.isFallback}
                  />
                </div>
              )}
            </GlassCard>
          </div>

          {/* Panel — guess form / result */}
          <div className="lg:col-span-5 xl:col-span-4">
            <GlassCard innerClassName="flex flex-col gap-5 p-6">
              <ScoreBar
                score={game.score}
                roundsPlayed={game.roundsPlayed}
                mode={game.mode}
                roundsPerGame={roundsPerGame}
                stats={stats}
                onResetStats={resetStats}
              />

              {error && phase !== 'loading' && (
                <div className="flex items-center gap-2 rounded-2xl bg-amber-500/10 px-4 py-2.5 text-[13px] text-amber-200/90 ring-1 ring-amber-400/20">
                  <span className="text-amber-200">⚠</span>
                  {error}
                </div>
              )}

              {round && phase === 'guessing' && (
                <GuessForm onSubmit={submitGuess} />
              )}

              {round && phase === 'revealed' && game.revealed && (
                <>
                  <ResultPanel round={round} result={game.revealed} />
                  <div className="mt-1 flex flex-col gap-3 sm:flex-row">
                    {isFixedLastRound ? (
                      <ActionButton label="View results" onClick={endGame} />
                    ) : (
                      <ActionButton label="Next character" onClick={advance} />
                    )}
                    {game.mode === 'endless' && (
                      <ActionButton
                        label="End & view results"
                        variant="ghost"
                        onClick={endGame}
                      />
                    )}
                  </div>
                </>
              )}
            </GlassCard>
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="relative flex min-h-[100dvh] w-full flex-col">
      <Background />
      <div className="relative z-0 flex-1">{renderBody()}</div>
      <CreditFooter />
    </main>
  )
}
