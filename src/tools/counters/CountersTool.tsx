import type { ToolAction } from '../../types'
import { actionButton, quietButton } from '../../common/styles'
import { toolColors } from '../../common/toolColors'
import {
  MAX_COUNTERS,
  counterCount,
  counterEquation,
  counterSummary,
  type CounterPiece,
  type CountersState,
} from './counters'

export function CounterKey() {
  return (
    <ul
      aria-label="Color key"
      className="flex flex-col gap-1 text-base font-semibold sm:flex-row sm:flex-wrap sm:gap-x-6"
    >
      <li>Yellow = positive (+)</li>
      <li>Red = negative ({'\u2212'})</li>
      <li>One yellow + one red = zero</li>
    </ul>
  )
}

function PieceButton({
  piece,
  dispatch,
}: {
  piece: CounterPiece
  dispatch: (action: ToolAction) => void
}) {
  const positive = piece.color === 'positive'
  return (
    <button
      type="button"
      className="inline-flex size-12 items-center justify-center rounded-full border-2 text-sm font-bold"
      style={{
        backgroundColor: positive
          ? toolColors.positiveFill
          : toolColors.negativeFill,
        color: positive ? toolColors.positiveInk : toolColors.negativeInk,
        borderColor: positive
          ? toolColors.positiveEdge
          : toolColors.negativeEdge,
      }}
      aria-label={positive ? 'Remove a yellow chip' : 'Remove a red chip'}
      onClick={() => dispatch({ type: 'remove', id: piece.id })}
    >
      <span className="text-2xl leading-none">{positive ? '+' : '\u2212'}</span>
    </button>
  )
}

export function CountersTool({
  state,
  dispatch,
}: {
  state: CountersState
  dispatch: (action: ToolAction) => void
}) {
  const summary = counterSummary(state)
  const full = state.pieces.length >= MAX_COUNTERS

  return (
    <div className="flex flex-col gap-6">
      <p
        aria-live="polite"
        className="text-3xl font-semibold tracking-tight break-words sm:text-4xl"
      >
        {counterCount(state)}
      </p>
      <p className="text-lg">{counterEquation(state)}</p>
      <CounterKey />
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          className={actionButton}
          style={{
            backgroundColor: toolColors.positiveFill,
            color: toolColors.positiveInk,
          }}
          disabled={full}
          onClick={() => dispatch({ type: 'add', color: 'positive' })}
        >
          Add a yellow +
        </button>
        <button
          type="button"
          className={actionButton}
          style={{
            backgroundColor: toolColors.negativeFill,
            color: toolColors.negativeInk,
          }}
          disabled={full}
          onClick={() => dispatch({ type: 'add', color: 'negative' })}
        >
          Add a red {'\u2212'}
        </button>
        <button
          type="button"
          className={quietButton}
          disabled={state.pieces.length === 0}
          onClick={() => dispatch({ type: 'clear' })}
        >
          Clear the mat
        </button>
      </div>

      <section
        aria-labelledby="unpaired-heading"
        className="flex flex-col gap-3"
      >
        <h2 id="unpaired-heading" className="text-lg font-semibold">
          Still counting
        </h2>
        {summary.unpairedPositives.length + summary.unpairedNegatives.length ===
        0 ? (
          <p className="text-ink-muted">No unpaired counters.</p>
        ) : (
          <ul className="flex flex-wrap gap-2" aria-label="Unpaired counters">
            {summary.unpairedPositives.map((piece) => (
              <li key={piece.id}>
                <PieceButton piece={piece} dispatch={dispatch} />
              </li>
            ))}
            {summary.unpairedNegatives.map((piece) => (
              <li key={piece.id}>
                <PieceButton piece={piece} dispatch={dispatch} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="pairs-heading" className="flex flex-col gap-3">
        <h2 id="pairs-heading" className="text-lg font-semibold">
          Zero pairs
        </h2>
        {summary.zeroPairs === 0 ? (
          <p className="text-ink-muted">
            One yellow and one red make zero. None yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Zero pairs">
            {summary.pairedPositives.map((positive, index) => {
              const negative = summary.pairedNegatives[index]
              if (!negative) return null
              return (
                <li key={positive.id} className="flex items-center gap-2">
                  <PieceButton piece={positive} dispatch={dispatch} />
                  <PieceButton piece={negative} dispatch={dispatch} />
                  <span className="text-ink-muted text-sm">cancels to 0</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
