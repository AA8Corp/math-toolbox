import { lazy, Suspense, useEffect, useMemo, useReducer, useState } from 'react'
import { StageBoundary, StageMessage } from '../../../stage/StageBoundary'
import { StageButton } from '../../../stage/StageButton'
import { playStageSound } from '../../../stage/sounds'
import { usePrefersReducedMotion } from '../../../stage/usePrefersReducedMotion'
import { canvasWebGLAvailable } from '../../../stage/webgl'
import type { ToolAction } from '../../../types'
import { CounterKey, CountersTool } from '../CountersTool'
import { MAX_COUNTERS, counterCount, type CountersState } from '../counters'
import {
  asCounters,
  chipLabel,
  counterMatInitialState,
  counterMatReducer,
  displayEquation,
  storyIsDone,
  zeroPairCount,
  type CounterMatAction,
} from './counterMat'
import { storyBeat } from './subtractStory'

const CounterMat3D = lazy(() =>
  import('./CounterMat3D').then((module) => ({
    default: module.CounterMat3D,
  })),
)

export function CounterMat({
  state,
  dispatch,
}: {
  state: CountersState
  dispatch: (action: ToolAction) => void
}) {
  const [view, setView] = useState<'3d' | 'simple'>('3d')
  const [mat, sendMat] = useReducer(counterMatReducer, counterMatInitialState)
  const [soundOn, setSoundOn] = useState(true)
  const reduceMotion = usePrefersReducedMotion()
  const webgl = useMemo(() => canvasWebGLAvailable(), [])
  const selected = mat.chips.find((chip) => chip.id === mat.selectedId) ?? null
  const pairs = zeroPairCount(mat.chips)
  const full = mat.chips.length >= MAX_COUNTERS

  useEffect(() => {
    if (!soundOn || mat.sound === 'none') return
    playStageSound(mat.sound)
  }, [mat.sound, mat.soundNonce, soundOn])

  const send = (action: CounterMatAction) => sendMat(action)
  const beat = mat.lesson ? storyBeat(mat.lesson.step) : null
  const count = counterCount(asCounters(mat.chips))
  const headline = beat ? beat.sentence : count
  const done = storyIsDone(mat)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="sr-only">
        Simple view keeps the original mat for a keyboard or a screen reader.
        The 3D view is the chips on a table. The buttons under the table do the
        same moves.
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
          3D mat
        </StageButton>
        <StageButton
          pressed={view === 'simple'}
          onClick={() => setView('simple')}
        >
          Simple view
        </StageButton>
        {view === '3d' ? (
          <>
            <StageButton
              disabled={full}
              onClick={() => send({ type: 'add', color: 'positive' })}
            >
              Add a yellow +
            </StageButton>
            <StageButton
              disabled={full}
              onClick={() => send({ type: 'add', color: 'negative' })}
            >
              Add a red {'\u2212'}
            </StageButton>
            <StageButton
              disabled={mat.chips.length + 2 > MAX_COUNTERS}
              onClick={() => send({ type: 'addPair' })}
            >
              Add a zero pair
            </StageButton>
            <StageButton
              disabled={pairs === 0}
              onClick={() => send({ type: 'clearPairs' })}
            >
              Clear zero pairs
            </StageButton>
            <StageButton onClick={() => send({ type: 'example' })}>
              Show 2 {'\u2212'} 3
            </StageButton>
            <StageButton
              pressed={soundOn}
              onClick={() => setSoundOn((on) => !on)}
            >
              {soundOn ? 'Sound on' : 'Sound off'}
            </StageButton>
            <StageButton onClick={() => send({ type: 'reset' })}>
              Start over
            </StageButton>
          </>
        ) : null}
      </div>

      {view === 'simple' ? (
        <CountersTool state={state} dispatch={dispatch} />
      ) : (
        <>
          <div
            data-testid="counter-stage"
            className="flex min-w-0 flex-col gap-3"
          >
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`text-3xl font-semibold tracking-tight break-words sm:text-4xl ${
                done
                  ? 'rounded-2xl border-2 border-lime-700 bg-lime-100 px-4 py-3'
                  : ''
              }`}
            >
              {headline}
            </p>
            {beat ? <p className="text-xl font-semibold">{count}</p> : null}
            <p className="text-lg">{displayEquation(mat)}</p>
            <CounterKey />
            {beat && !done ? (
              <StageButton tone="strong" onClick={() => send({ type: 'next' })}>
                Next
              </StageButton>
            ) : null}
            {mat.announcement !== headline ? (
              <p className="text-base">{mat.announcement}</p>
            ) : null}
            <div className="relative h-[440px] w-full touch-none overflow-hidden overscroll-none rounded-3xl bg-[#fff7ed] shadow-lg ring-1 ring-amber-300 select-none sm:h-[520px]">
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
                    The 3D mat could not start. Simple view still works on this
                    device.
                  </StageMessage>
                }
              >
                {webgl ? (
                  <Suspense
                    fallback={<StageMessage>Loading the 3D mat.</StageMessage>}
                  >
                    <CounterMat3D
                      chips={mat.chips}
                      selectedId={mat.selectedId}
                      reduceMotion={reduceMotion}
                      onSelect={(id) => send({ type: 'select', id })}
                      onPlace={(id, x, z) => send({ type: 'place', id, x, z })}
                    />
                  </Suspense>
                ) : (
                  <StageMessage>
                    This browser cannot draw the 3D mat. You can still use the
                    buttons, or switch to Simple view.
                  </StageMessage>
                )}
              </StageBoundary>
            </div>
          </div>

          <p>
            Drag a chip with one finger or the mouse. A yellow and a red snap
            into a zero pair when they touch, and a lime 0 marks the pair. Same
            color chips stack. Two fingers turn the mat, and a pinch or the
            scroll wheel zooms. To subtract, add zero pairs, then take the
            yellow chips away.
          </p>

          <div>
            <p id="chips-label" className="font-semibold">
              Chips on the mat
            </p>
            {mat.chips.length === 0 ? (
              <p className="text-ink-muted mt-2">No chips yet.</p>
            ) : (
              <div
                role="group"
                aria-labelledby="chips-label"
                className="mt-2 flex flex-wrap gap-2"
              >
                {mat.chips.map((chip) => (
                  <StageButton
                    key={chip.id}
                    pressed={chip.id === mat.selectedId}
                    onClick={() => send({ type: 'select', id: chip.id })}
                  >
                    {chipLabel(chip, mat.chips)}
                  </StageButton>
                ))}
              </div>
            )}
          </div>

          {selected ? (
            <section
              aria-labelledby="selected-chip-title"
              className="flex flex-col gap-3 rounded-2xl border-2 border-zinc-300 bg-white p-4"
            >
              <h2 id="selected-chip-title" className="text-lg font-semibold">
                {chipLabel(selected, mat.chips)}
              </h2>
              <div
                role="group"
                aria-label="Move the selected chip"
                className="flex flex-wrap gap-2"
              >
                <StageButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'left' })
                  }
                >
                  Move left
                </StageButton>
                <StageButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'right' })
                  }
                >
                  Move right
                </StageButton>
                <StageButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'up' })
                  }
                >
                  Move up the mat
                </StageButton>
                <StageButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'down' })
                  }
                >
                  Move down the mat
                </StageButton>
                <StageButton
                  onClick={() => send({ type: 'flip', id: selected.id })}
                >
                  Flip this chip
                </StageButton>
                <StageButton
                  onClick={() => send({ type: 'remove', id: selected.id })}
                >
                  Put this chip away
                </StageButton>
              </div>
            </section>
          ) : (
            <p>Choose a chip, then flip it, move it, or put it away.</p>
          )}
        </>
      )}
    </div>
  )
}
