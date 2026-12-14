import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import type { ToolAction } from '../../types'
import {
  integersBetween,
  plainInteger,
  spokenInteger,
} from '../../common/integers'
import { actionButton, quietButton } from '../../common/styles'
import { toolColors } from '../../common/toolColors'
import {
  NUMBER_LINE_MAX,
  NUMBER_LINE_MAX_STEP,
  NUMBER_LINE_MIN,
  numberLineEquation,
  type NumberLineState,
} from './numberline'

const ticks = integersBetween(NUMBER_LINE_MIN, NUMBER_LINE_MAX)

export function NumberLineTool({
  state,
  dispatch,
}: {
  state: NumberLineState
  dispatch: (action: ToolAction) => void
}) {
  const groupRef = useRef<HTMLDivElement>(null)
  const lastJump = state.jumps[state.jumps.length - 1]

  useEffect(() => {
    const root = groupRef.current
    if (!root) return

    function revealCurrent() {
      const current = root?.querySelector<HTMLButtonElement>(
        `[data-value="${state.position}"]`,
      )
      if (!current) return
      if (root?.contains(document.activeElement)) current.focus()
      if (typeof current.scrollIntoView === 'function') {
        current.scrollIntoView({ inline: 'center', block: 'nearest' })
      }
    }

    revealCurrent()
    window.addEventListener('resize', revealCurrent)
    return () => window.removeEventListener('resize', revealCurrent)
  }, [state.position])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      dispatch({ type: 'place', value: state.position + 1 })
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      dispatch({ type: 'place', value: state.position - 1 })
    } else if (event.key === 'Home') {
      event.preventDefault()
      dispatch({ type: 'place', value: NUMBER_LINE_MIN })
    } else if (event.key === 'End') {
      event.preventDefault()
      dispatch({ type: 'place', value: NUMBER_LINE_MAX })
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <p
        aria-live="polite"
        className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        {numberLineEquation(state)}
        {state.notice ? (
          <span className="text-brand-ink mt-2 block text-base font-medium">
            {state.notice}
          </span>
        ) : null}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div
          className="flex items-center gap-2"
          role="group"
          aria-label="Jump size"
        >
          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-700 bg-white text-xl font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Decrease jump size"
            disabled={state.step <= 1}
            onClick={() => dispatch({ type: 'setStep', step: state.step - 1 })}
          >
            {'\u2212'}
          </button>
          <span className="min-w-28 text-center text-lg font-semibold whitespace-nowrap">
            Jump size {state.step}
          </span>
          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-700 bg-white text-xl font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Increase jump size"
            disabled={state.step >= NUMBER_LINE_MAX_STEP}
            onClick={() => dispatch({ type: 'setStep', step: state.step + 1 })}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className={actionButton}
          style={{
            backgroundColor: toolColors.barB,
            color: toolColors.negativeInk,
          }}
          aria-label={`Jump left by ${state.step}`}
          onClick={() => dispatch({ type: 'jump', direction: 'subtract' })}
        >
          Jump left
        </button>
        <button
          type="button"
          className={actionButton}
          style={{
            backgroundColor: toolColors.barA,
            color: toolColors.negativeInk,
          }}
          aria-label={`Jump right by ${state.step}`}
          onClick={() => dispatch({ type: 'jump', direction: 'add' })}
        >
          Jump right
        </button>
        <button
          type="button"
          className={quietButton}
          disabled={state.jumps.length === 0}
          onClick={() => dispatch({ type: 'undo' })}
        >
          Undo last jump
        </button>
        <button
          type="button"
          className={quietButton}
          onClick={() => dispatch({ type: 'reset' })}
        >
          Reset the line
        </button>
      </div>

      <p className="text-ink-muted max-w-3xl text-base">
        Tap a number to start there. On a keyboard, tab to the line and use the
        arrow keys to move one number at a time. Home moves to{' '}
        {plainInteger(NUMBER_LINE_MIN)} and End moves to{' '}
        {plainInteger(NUMBER_LINE_MAX)}. Choosing a point this way clears the
        jumps so you can start again.
      </p>

      <div className="max-w-full overflow-x-auto p-1">
        <div
          ref={groupRef}
          role="radiogroup"
          aria-orientation="horizontal"
          aria-label={`Number line from ${spokenInteger(NUMBER_LINE_MIN)} to ${spokenInteger(NUMBER_LINE_MAX)}`}
          className="flex w-max min-w-full gap-1"
          onKeyDown={onKeyDown}
        >
          {ticks.map((tick) => {
            const selected = tick === state.position
            const jumpStart = lastJump?.from === tick
            return (
              <button
                key={tick}
                type="button"
                role="radio"
                data-value={tick}
                aria-checked={selected}
                aria-label={spokenInteger(tick)}
                tabIndex={selected ? 0 : -1}
                className="flex h-14 w-10 shrink-0 flex-col items-center justify-end rounded-md border-2 pb-1 text-sm font-semibold"
                style={{
                  borderColor: selected
                    ? toolColors.barA
                    : jumpStart
                      ? toolColors.barB
                      : toolColors.barEdge,
                  backgroundColor: selected ? '#ede9fe' : toolColors.barEmpty,
                  color: toolColors.positiveInk,
                }}
                onClick={() => dispatch({ type: 'place', value: tick })}
              >
                <span
                  aria-hidden="true"
                  className="mb-1 h-3 w-0.5"
                  style={{ backgroundColor: toolColors.barEdge }}
                />
                {plainInteger(tick)}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
