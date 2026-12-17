import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { StageBoundary, StageMessage } from '../../../stage/StageBoundary'
import { StageButton } from '../../../stage/StageButton'
import { playStageSound } from '../../../stage/sounds'
import { usePrefersReducedMotion } from '../../../stage/usePrefersReducedMotion'
import { canvasWebGLAvailable } from '../../../stage/webgl'
import type { ToolAction } from '../../../types'
import { NumberLineTool } from '../NumberLineTool'
import {
  NUMBER_LINE_MAX_STEP,
  numberLineEquation,
  type NumberLineState,
} from '../numberline'

const NumberLineLab3D = lazy(() =>
  import('./NumberLineLab3D').then((module) => ({
    default: module.NumberLineLab3D,
  })),
)

export function NumberLineLab({
  state,
  dispatch,
}: {
  state: NumberLineState
  dispatch: (action: ToolAction) => void
}) {
  const [view, setView] = useState<'3d' | 'simple'>('3d')
  const [soundOn, setSoundOn] = useState(true)
  const reduceMotion = usePrefersReducedMotion()
  const webgl = useMemo(() => canvasWebGLAvailable(), [])
  const positionRef = useRef(state.position)

  useEffect(() => {
    const before = positionRef.current
    positionRef.current = state.position
    if (!soundOn || before === state.position) return
    const last = state.jumps[state.jumps.length - 1]
    if (
      last &&
      last.from === before &&
      last.from + last.delta === state.position
    ) {
      playStageSound(last.delta >= 0 ? 'hop' : 'drop')
      return
    }
    playStageSound('pop')
  }, [soundOn, state.jumps, state.position])

  function hopBy(delta: number) {
    const step = Math.min(Math.abs(delta), NUMBER_LINE_MAX_STEP)
    dispatch({ type: 'setStep', step })
    dispatch({
      type: 'jump',
      direction: delta > 0 ? 'add' : 'subtract',
    })
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="sr-only">
        Simple view keeps the original number line for a keyboard or a screen
        reader. The 3D view is a hopper on a line. The buttons under the line do
        the same jumps.
      </p>
      <div
        role="group"
        aria-label="Choose a view"
        className="flex flex-wrap gap-2"
      >
        <StageButton
          pressed={view === '3d'}
          onClick={() => setView('3d')}
          tone={view === '3d' ? 'strong' : 'quiet'}
        >
          3D line
        </StageButton>
        <StageButton
          pressed={view === 'simple'}
          onClick={() => setView('simple')}
        >
          Simple view
        </StageButton>
        {view === '3d' ? (
          <StageButton
            pressed={soundOn}
            onClick={() => setSoundOn((on) => !on)}
          >
            {soundOn ? 'Sound on' : 'Sound off'}
          </StageButton>
        ) : null}
      </div>

      {view === 'simple' ? (
        <NumberLineTool state={state} dispatch={dispatch} />
      ) : (
        <>
          <div
            data-testid="number-line-stage"
            className="flex min-w-0 flex-col gap-3"
          >
            <p
              aria-live="polite"
              className="max-w-full text-3xl font-semibold tracking-tight break-words sm:text-4xl"
            >
              {numberLineEquation(state)}
              {state.notice ? (
                <span className="text-brand-ink mt-2 block text-base font-medium">
                  {state.notice}
                </span>
              ) : null}
            </p>
            <div className="relative h-[440px] w-full touch-none overflow-hidden overscroll-none rounded-3xl bg-[#e0f2fe] shadow-lg ring-1 ring-sky-300 select-none sm:h-[520px]">
              <StageBoundary
                fallback={
                  <StageMessage
                    action={
                      <StageButton
                        onClick={() => setView('simple')}
                        tone="strong"
                      >
                        Open Simple view
                      </StageButton>
                    }
                  >
                    The 3D line could not start. Simple view still works on this
                    device.
                  </StageMessage>
                }
              >
                {webgl ? (
                  <Suspense
                    fallback={
                      <StageMessage>Loading the 3D number line.</StageMessage>
                    }
                  >
                    <NumberLineLab3D
                      position={state.position}
                      jumps={state.jumps}
                      reduceMotion={reduceMotion}
                      onHop={hopBy}
                      onPlace={(value) => dispatch({ type: 'place', value })}
                    />
                  </Suspense>
                ) : (
                  <StageMessage>
                    This browser cannot draw the 3D line. You can still use the
                    buttons, or switch to Simple view.
                  </StageMessage>
                )}
              </StageBoundary>
            </div>
          </div>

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
                onClick={() =>
                  dispatch({ type: 'setStep', step: state.step - 1 })
                }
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
                onClick={() =>
                  dispatch({ type: 'setStep', step: state.step + 1 })
                }
              >
                +
              </button>
            </div>
            <StageButton
              label={`Jump left by ${state.step}`}
              onClick={() => dispatch({ type: 'jump', direction: 'subtract' })}
            >
              Jump left
            </StageButton>
            <StageButton
              label={`Jump right by ${state.step}`}
              onClick={() => dispatch({ type: 'jump', direction: 'add' })}
            >
              Jump right
            </StageButton>
            <StageButton
              disabled={state.jumps.length === 0}
              onClick={() => dispatch({ type: 'undo' })}
            >
              Undo last jump
            </StageButton>
            <StageButton onClick={() => dispatch({ type: 'reset' })}>
              Reset the line
            </StageButton>
          </div>

          <p>
            Drag the hopper left to subtract or right to add. The arc shows the
            jump before you let go. Green arcs go toward positive numbers.
            Purple arcs go toward negative numbers. Tap a number to start there.
            One finger on the empty line slides it. Two fingers turn it, and a
            pinch zooms the line only.
          </p>
        </>
      )}
    </div>
  )
}
