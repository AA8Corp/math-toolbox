import type { ToolAction } from '../../types'
import { spokenInteger } from '../../common/integers'

export const MAX_COUNTERS = 20

export type CounterColor = 'positive' | 'negative'

export interface CounterPiece {
  id: number
  color: CounterColor
}

export interface CountersState {
  pieces: CounterPiece[]
  nextId: number
}

export const countersInitialState: CountersState = {
  pieces: [],
  nextId: 1,
}

export interface CounterSummary {
  positives: CounterPiece[]
  negatives: CounterPiece[]
  zeroPairs: number
  unpairedPositives: CounterPiece[]
  unpairedNegatives: CounterPiece[]
  pairedPositives: CounterPiece[]
  pairedNegatives: CounterPiece[]
  value: number
}

export function counterSummary(state: CountersState): CounterSummary {
  const positives = state.pieces.filter((piece) => piece.color === 'positive')
  const negatives = state.pieces.filter((piece) => piece.color === 'negative')
  const zeroPairs = Math.min(positives.length, negatives.length)
  return {
    positives,
    negatives,
    zeroPairs,
    unpairedPositives: positives.slice(zeroPairs),
    unpairedNegatives: negatives.slice(zeroPairs),
    pairedPositives: positives.slice(0, zeroPairs),
    pairedNegatives: negatives.slice(0, zeroPairs),
    value: positives.length - negatives.length,
  }
}

function formatValue(value: number): string {
  if (value > 0) return `+${value}`
  if (value < 0) return `\u2212${Math.abs(value)}`
  return '0'
}

export function counterEquation(state: CountersState): string {
  const summary = counterSummary(state)
  if (summary.positives.length === 0 && summary.negatives.length === 0) {
    return '0'
  }
  return `(+${summary.positives.length}) + (\u2212${summary.negatives.length}) = ${formatValue(summary.value)}`
}

export function describeCounters(state: CountersState): string {
  const summary = counterSummary(state)
  const positive = summary.positives.length
  const negative = summary.negatives.length
  if (positive === 0 && negative === 0) {
    return 'The mat is empty. The value is zero. Add a yellow counter for positive 1, or a red counter for negative 1.'
  }
  const positiveLabel =
    positive === 1 ? '1 positive counter' : `${positive} positive counters`
  const negativeLabel =
    negative === 1 ? '1 negative counter' : `${negative} negative counters`
  const pairs =
    summary.zeroPairs === 0
      ? 'There are no zero pairs.'
      : summary.zeroPairs === 1
        ? '1 zero pair cancels out.'
        : `${summary.zeroPairs} zero pairs cancel out.`
  const full =
    state.pieces.length >= MAX_COUNTERS
      ? ` The mat is full at ${MAX_COUNTERS} counters.`
      : ''
  return `${positiveLabel} and ${negativeLabel}. ${pairs} The value is ${spokenInteger(summary.value)}.${full}`
}

function isColor(value: unknown): value is CounterColor {
  return value === 'positive' || value === 'negative'
}

export function countersReducer(
  state: CountersState,
  action: ToolAction,
): CountersState {
  switch (action.type) {
    case 'add': {
      if (!isColor(action.color)) return state
      if (state.pieces.length >= MAX_COUNTERS) return state
      return {
        pieces: [...state.pieces, { id: state.nextId, color: action.color }],
        nextId: state.nextId + 1,
      }
    }
    case 'remove': {
      if (typeof action.id !== 'number') return state
      const pieces = state.pieces.filter((piece) => piece.id !== action.id)
      if (pieces.length === state.pieces.length) return state
      return { ...state, pieces }
    }
    case 'clear': {
      if (state.pieces.length === 0) return state
      return { pieces: [], nextId: state.nextId }
    }
    default:
      return state
  }
}
