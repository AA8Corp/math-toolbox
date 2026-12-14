import type { ToolAction } from '../../types'
import { actionButton, quietButton } from '../../common/styles'
import { toolColors } from '../../common/toolColors'
import {
  MAX_DENOMINATOR,
  MIN_DENOMINATOR,
  comparisonSentence,
  fractionReadout,
  type BarSide,
  type BarState,
  type FractionBarsState,
} from './fractionBars'

function BarPanel({
  name,
  side,
  bar,
  fill,
  dispatch,
}: {
  name: string
  side: BarSide
  bar: BarState
  fill: string
  dispatch: (action: ToolAction) => void
}) {
  const parts = Array.from({ length: bar.denominator }, (_, index) => index + 1)

  return (
    <section
      aria-labelledby={`bar-${side}-heading`}
      className="flex flex-col gap-3"
    >
      <h2 id={`bar-${side}-heading`} className="text-lg font-semibold">
        Bar {name}
      </h2>
      <p className="text-3xl font-semibold tracking-tight">
        {fractionReadout(bar)}
      </p>
      <p className="text-ink-muted">
        {bar.numerator} of {bar.denominator} equal{' '}
        {bar.denominator === 1 ? 'part' : 'parts'} shaded.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          className={quietButton}
          aria-label={`Fewer parts on Bar ${name}`}
          disabled={bar.denominator <= MIN_DENOMINATOR}
          onClick={() =>
            dispatch({
              type: 'setDenominator',
              bar: side,
              denominator: bar.denominator - 1,
            })
          }
        >
          Fewer parts
        </button>
        <button
          type="button"
          className={quietButton}
          aria-label={`More parts on Bar ${name}`}
          disabled={bar.denominator >= MAX_DENOMINATOR}
          onClick={() =>
            dispatch({
              type: 'setDenominator',
              bar: side,
              denominator: bar.denominator + 1,
            })
          }
        >
          More parts
        </button>
        <button
          type="button"
          className={actionButton}
          style={{ backgroundColor: fill, color: toolColors.negativeInk }}
          aria-label={`Shade one more part on Bar ${name}`}
          disabled={bar.numerator >= bar.denominator}
          onClick={() =>
            dispatch({
              type: 'setNumerator',
              bar: side,
              numerator: bar.numerator + 1,
            })
          }
        >
          Shade one more
        </button>
        <button
          type="button"
          className={quietButton}
          aria-label={`Unshade one part on Bar ${name}`}
          disabled={bar.numerator <= 0}
          onClick={() =>
            dispatch({
              type: 'setNumerator',
              bar: side,
              numerator: bar.numerator - 1,
            })
          }
        >
          Unshade one
        </button>
      </div>
      <div
        className="flex w-full gap-1"
        role="group"
        aria-label={`Bar ${name}, ${bar.numerator} of ${bar.denominator} shaded`}
      >
        {parts.map((index) => {
          const shaded = index <= bar.numerator
          return (
            <button
              key={index}
              type="button"
              aria-pressed={shaded}
              aria-label={`Bar ${name} part ${index} of ${bar.denominator}, ${shaded ? 'shaded' : 'not shaded'}`}
              className="h-14 min-w-0 flex-1 border-2"
              style={{
                backgroundColor: shaded ? fill : toolColors.barEmpty,
                borderColor: toolColors.barEdge,
              }}
              onClick={() => dispatch({ type: 'shadePart', bar: side, index })}
            />
          )
        })}
      </div>
    </section>
  )
}

export function FractionBarsTool({
  state,
  dispatch,
}: {
  state: FractionBarsState
  dispatch: (action: ToolAction) => void
}) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <p aria-live="polite" className="text-2xl font-semibold sm:text-3xl">
        {comparisonSentence(state)}
      </p>
      <div className="grid min-w-0 gap-8 lg:grid-cols-2">
        <BarPanel
          name="A"
          side="left"
          bar={state.left}
          fill={toolColors.barA}
          dispatch={dispatch}
        />
        <BarPanel
          name="B"
          side="right"
          bar={state.right}
          fill={toolColors.barB}
          dispatch={dispatch}
        />
      </div>
    </div>
  )
}
