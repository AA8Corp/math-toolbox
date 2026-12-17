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

function plainResult(value: number): string {
  if (value < 0) return `\u2212${Math.abs(value)}`
  return String(value)
}

/** Smaller line under the count. Positive numbers have no leading plus. */
export function counterEquation(state: CountersState): string {
  const summary = counterSummary(state)
  const yellow = summary.positives.length
  const red = summary.negatives.length
  if (yellow === 0 && red === 0) return '0'
  if (red === 0) return String(yellow)
  if (yellow === 0) return `\u2212${red}`
  return `${yellow} + (\u2212${red}) = ${plainResult(summary.value)}`
}

/** The words a student reads first. */
export function counterCount(state: CountersState): string {
  const summary = counterSummary(state)
  const yellow = summary.positives.length
  const red = summary.negatives.length
  const full =
    state.pieces.length >= MAX_COUNTERS
      ? ` The mat is full at ${MAX_COUNTERS} chips.`
      : ''
  if (yellow === 0 && red === 0) {
    return `The mat is empty. The value is 0.${full}`
  }
  const colors =
    yellow > 0 && red > 0
      ? `${yellow} yellow, ${red} red.`
      : yellow > 0
        ? `${yellow} yellow.`
        : `${red} red.`
  const pairs =
    summary.zeroPairs === 0
      ? ''
      : summary.zeroPairs === 1
        ? ' 1 zero pair cancels out.'
        : ` ${summary.zeroPairs} zero pairs cancel out.`
  let ending: string
  if (yellow > 0 && red > 0) {
    if (summary.value > 0) {
      ending = ` ${summary.value} yellow left, so the value is ${summary.value}.`
    } else if (summary.value < 0) {
      const left = Math.abs(summary.value)
      ending = ` ${left} red left, so the value is \u2212${left}.`
    } else {
      ending = ' Nothing left, so the value is 0.'
    }
  } else if (summary.value < 0) {
    ending = ` The value is \u2212${Math.abs(summary.value)}.`
  } else {
    ending = ` The value is ${summary.value}.`
  }
  return `${colors}${pairs}${ending}${full}`
}

export function describeCounters(state: CountersState): string {
  const summary = counterSummary(state)
  if (summary.positives.length === 0 && summary.negatives.length === 0) {
    return `The mat is empty. The value is ${spokenInteger(0)}. Add a yellow chip for positive, or a red chip for negative.`
  }
  return counterCount(state)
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
