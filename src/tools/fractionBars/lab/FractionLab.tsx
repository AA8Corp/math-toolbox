import { lazy, Suspense, useEffect, useMemo, useReducer, useState } from 'react'
import { StageBoundary, StageMessage } from '../../../stage/StageBoundary'
import { StageButton } from '../../../stage/StageButton'
import { usePrefersReducedMotion } from '../../../stage/usePrefersReducedMotion'
import { canvasWebGLAvailable } from '../../../stage/webgl'
import type { ToolAction } from '../../../types'
import { FractionBarsTool } from '../FractionBarsTool'
import type { FractionBarsState } from '../fractionBars'
import {
  fractionLabInitialState,
  fractionLabReducer,
  pieceFact,
  pieceLabels,
  splitChoices,
  type FractionLabAction,
  type LabTone,
} from './fractionLab'
import { DENOM_STYLES } from './palette'
import { playLabSound } from './sounds'

const FractionLab3D = lazy(() =>
  import('./FractionLab3D').then((module) => ({
    default: module.FractionLab3D,
  })),
)

const toneClass: Record<LabTone, string> = {
  info: 'border-zinc-300 bg-white',
  equal: 'border-lime-700 bg-lime-100',
  more: 'border-amber-700 bg-amber-100',
  less: 'border-violet-800 bg-violet-100',
}

export function FractionLab({
  state,
  dispatch,
}: {
  state: FractionBarsState
  dispatch: (action: ToolAction) => void
}) {
  const [view, setView] = useState<'3d' | 'simple'>('3d')
  const [lab, dispatchLab] = useReducer(
    fractionLabReducer,
    fractionLabInitialState,
  )
  const [soundOn, setSoundOn] = useState(true)
  const reduceMotion = usePrefersReducedMotion()
  const webgl = useMemo(() => canvasWebGLAvailable(), [])
  const labels = pieceLabels(lab.pieces)
  const selected =
    lab.pieces.find((piece) => piece.id === lab.selectedId) ?? null
  const choices = selected ? splitChoices(selected.denominator) : []

  useEffect(() => {
    if (!soundOn || lab.sound === 'none') return
    playLabSound(lab.sound)
  }, [lab.sound, lab.soundNonce, soundOn])

  const send = (action: FractionLabAction) => dispatchLab(action)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="sr-only">
        Simple view keeps the original bars for a keyboard or a screen reader.
        The 3D view is the blocks on a table. The buttons under the table do the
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
          3D blocks
        </StageButton>
        <StageButton
          pressed={view === 'simple'}
          onClick={() => setView('simple')}
        >
          Simple view
        </StageButton>
        {view === '3d' ? (
          <>
            <StageButton onClick={() => send({ type: 'addWhole' })}>
              Add a whole bar
            </StageButton>
            <StageButton onClick={() => send({ type: 'example' })}>
              Show 2/4 on 1/2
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
        <FractionBarsTool state={state} dispatch={dispatch} />
      ) : (
        <>
          <div
            data-testid="fraction-stage"
            className="flex min-w-0 flex-col gap-3"
          >
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`rounded-2xl border-2 px-4 py-3 text-lg leading-snug font-semibold sm:text-2xl ${toneClass[lab.tone]}`}
            >
              {lab.announcement}
            </p>
            <div className="relative h-[440px] w-full touch-none overflow-hidden overscroll-none rounded-3xl bg-[#efe8ff] shadow-lg ring-1 ring-violet-200 select-none sm:h-[500px]">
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
                    The 3D table could not start. Simple view still works on
                    this device.
                  </StageMessage>
                }
              >
                {webgl ? (
                  <Suspense
                    fallback={
                      <StageMessage>Loading the 3D blocks.</StageMessage>
                    }
                  >
                    <FractionLab3D
                      pieces={lab.pieces}
                      selectedId={lab.selectedId}
                      reduceMotion={reduceMotion}
                      onSelect={(id) => send({ type: 'select', id })}
                      onPlace={(id, x, z) => send({ type: 'place', id, x, z })}
                    />
                  </Suspense>
                ) : (
                  <StageMessage>
                    This browser cannot draw the 3D table. You can still use the
                    buttons, or switch to Simple view.
                  </StageMessage>
                )}
              </StageBoundary>
            </div>
          </div>

          <p>
            Drag a block with one finger or the mouse. Edges snap together.
            Stack one row on another to compare. Two fingers turn the table, and
            a pinch or the scroll wheel zooms. Drag the empty table to turn it
            with a mouse.
          </p>

          <div>
            <p id="color-legend" className="text-sm font-semibold">
              Colors
            </p>
            <ul
              aria-labelledby="color-legend"
              className="mt-2 flex flex-wrap gap-2"
            >
              {DENOM_STYLES.map((style) => (
                <li key={style.denominator}>
                  <span
                    className="inline-flex min-h-8 items-center rounded-full px-2.5 py-1 text-sm font-bold"
                    style={{ backgroundColor: style.fill, color: style.ink }}
                  >
                    {style.denominator === 1
                      ? '1 whole'
                      : `1/${style.denominator}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p id="blocks-label" className="font-semibold">
              Blocks on the table
            </p>
            <div
              role="group"
              aria-labelledby="blocks-label"
              className="mt-2 flex flex-wrap gap-2"
            >
              {lab.pieces.map((piece) => (
                <StageButton
                  key={piece.id}
                  pressed={piece.id === lab.selectedId}
                  onClick={() => send({ type: 'select', id: piece.id })}
                >
                  {labels.get(piece.id)}
                </StageButton>
              ))}
            </div>
          </div>

          {selected ? (
            <section
              aria-labelledby="selected-block-title"
              className="flex flex-col gap-3 rounded-2xl border-2 border-zinc-300 bg-white p-4"
            >
              <h2 id="selected-block-title" className="text-lg font-semibold">
                {labels.get(selected.id)}
              </h2>
              <p>{pieceFact(selected)}</p>
              {choices.length > 0 ? (
                <div>
                  <p id="split-label" className="font-semibold">
                    Split into equal parts
                  </p>
                  <div
                    role="group"
                    aria-labelledby="split-label"
                    className="mt-2 flex flex-wrap gap-2"
                  >
                    {choices.map((choice) => (
                      <StageButton
                        key={choice.denominator}
                        onClick={() =>
                          send({
                            type: 'split',
                            id: selected.id,
                            parts: choice.parts,
                          })
                        }
                      >
                        Split into {choice.label}
                      </StageButton>
                    ))}
                  </div>
                </div>
              ) : (
                <p>This block is as small as this set goes.</p>
              )}
              <div
                role="group"
                aria-label="Move the selected block"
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
                    send({ type: 'nudge', id: selected.id, direction: 'row' })
                  }
                >
                  Move to another row
                </StageButton>
                <StageButton
                  onClick={() => send({ type: 'stack', id: selected.id })}
                >
                  Stack on another bar
                </StageButton>
                <StageButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'table' })
                  }
                >
                  Put on the table
                </StageButton>
                <StageButton
                  onClick={() => send({ type: 'remove', id: selected.id })}
                >
                  Put this block away
                </StageButton>
              </div>
            </section>
          ) : (
            <p>
              Choose a block, then split it or move it. You can also drag it on
              the table.
            </p>
          )}
        </>
      )}
    </div>
  )
}
