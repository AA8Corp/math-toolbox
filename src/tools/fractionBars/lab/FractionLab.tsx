import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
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

function canvasWebGLAvailable(): boolean {
  if (import.meta.env.MODE === 'test') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    let query: MediaQueryList
    try {
      query = window.matchMedia('(prefers-reduced-motion: reduce)')
    } catch {
      return
    }
    const update = () => setReduce(query.matches)
    update()
    query.addEventListener?.('change', update)
    return () => query.removeEventListener?.('change', update)
  }, [])
  return reduce
}

class StageBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

const toneClass: Record<LabTone, string> = {
  info: 'border-zinc-300 bg-white',
  equal: 'border-lime-700 bg-lime-100',
  more: 'border-amber-700 bg-amber-100',
  less: 'border-violet-800 bg-violet-100',
}

function LabButton({
  children,
  pressed,
  onClick,
  tone = 'quiet',
}: {
  children: ReactNode
  pressed?: boolean
  onClick: () => void
  tone?: 'quiet' | 'strong'
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...(pressed === undefined ? {} : { 'aria-pressed': pressed })}
      className={
        tone === 'strong'
          ? 'bg-brand-ink inline-flex min-h-11 max-w-full items-center justify-center rounded-xl px-3 py-2 text-base font-semibold whitespace-nowrap text-white'
          : `inline-flex min-h-11 max-w-full items-center justify-center rounded-xl border-2 px-3 py-2 text-base font-semibold whitespace-nowrap ${
              pressed
                ? 'border-brand-ink bg-brand-soft text-brand-ink'
                : 'border-zinc-700 bg-white'
            }`
      }
    >
      {children}
    </button>
  )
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
        <LabButton
          pressed={view === '3d'}
          onClick={() => setView('3d')}
          tone={view === '3d' ? 'strong' : 'quiet'}
        >
          3D blocks
        </LabButton>
        <LabButton
          pressed={view === 'simple'}
          onClick={() => setView('simple')}
        >
          Simple view
        </LabButton>
        {view === '3d' ? (
          <>
            <LabButton onClick={() => send({ type: 'addWhole' })}>
              Add a whole bar
            </LabButton>
            <LabButton onClick={() => send({ type: 'example' })}>
              Show 2/4 on 1/2
            </LabButton>
            <LabButton
              pressed={soundOn}
              onClick={() => setSoundOn((on) => !on)}
            >
              {soundOn ? 'Sound on' : 'Sound off'}
            </LabButton>
            <LabButton onClick={() => send({ type: 'reset' })}>
              Start over
            </LabButton>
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
                      <LabButton
                        onClick={() => setView('simple')}
                        tone="strong"
                      >
                        Open Simple view
                      </LabButton>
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
                <LabButton
                  key={piece.id}
                  pressed={piece.id === lab.selectedId}
                  onClick={() => send({ type: 'select', id: piece.id })}
                >
                  {labels.get(piece.id)}
                </LabButton>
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
                      <LabButton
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
                      </LabButton>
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
                <LabButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'left' })
                  }
                >
                  Move left
                </LabButton>
                <LabButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'right' })
                  }
                >
                  Move right
                </LabButton>
                <LabButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'row' })
                  }
                >
                  Move to another row
                </LabButton>
                <LabButton
                  onClick={() => send({ type: 'stack', id: selected.id })}
                >
                  Stack on another bar
                </LabButton>
                <LabButton
                  onClick={() =>
                    send({ type: 'nudge', id: selected.id, direction: 'table' })
                  }
                >
                  Put on the table
                </LabButton>
                <LabButton
                  onClick={() => send({ type: 'remove', id: selected.id })}
                >
                  Put this block away
                </LabButton>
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

function StageMessage({
  children,
  action,
}: {
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex h-full flex-col items-start justify-center gap-3 p-6">
      <p className="max-w-md text-lg">{children}</p>
      {action}
    </div>
  )
}
