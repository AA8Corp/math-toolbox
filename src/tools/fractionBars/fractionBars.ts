import type { ToolAction } from '../../types'
import { compareFractions, simplify } from '../../common/fractions'

export const MIN_DENOMINATOR = 1
export const MAX_DENOMINATOR = 12

export interface BarState {
  denominator: number
  numerator: number
}

export interface FractionBarsState {
  left: BarState
  right: BarState
}

export const fractionBarsInitialState: FractionBarsState = {
  left: { denominator: 4, numerator: 1 },
  right: { denominator: 4, numerator: 1 },
}

export type BarSide = 'left' | 'right'

export function fractionReadout(bar: BarState): string {
  const simple = simplify(bar.numerator, bar.denominator)
  const raw = `${bar.numerator}/${bar.denominator}`
  if (
    simple.numerator === bar.numerator &&
    simple.denominator === bar.denominator
  ) {
    return raw
  }
  if (simple.denominator === 1) return `${raw} = ${simple.numerator}`
  return `${raw} = ${simple.numerator}/${simple.denominator}`
}

export function comparisonSentence(state: FractionBarsState): string {
  const relation = compareFractions(state.left, state.right)
  const word =
    relation === 0 ? 'equal to' : relation < 0 ? 'less than' : 'greater than'
  return `Bar A (${fractionReadout(state.left)}) is ${word} Bar B (${fractionReadout(state.right)}).`
}

export function describeFractionBars(state: FractionBarsState): string {
  return `Bar A shows ${state.left.numerator} of ${state.left.denominator}. Bar B shows ${state.right.numerator} of ${state.right.denominator}. ${comparisonSentence(state)}`
}

function isBar(value: unknown): value is BarSide {
  return value === 'left' || value === 'right'
}

function withBar(
  state: FractionBarsState,
  bar: BarSide,
  next: BarState,
): FractionBarsState {
  return bar === 'left' ? { ...state, left: next } : { ...state, right: next }
}

export function fractionBarsReducer(
  state: FractionBarsState,
  action: ToolAction,
): FractionBarsState {
  switch (action.type) {
    case 'setDenominator': {
      if (!isBar(action.bar)) return state
      const denominator = action.denominator
      if (
        typeof denominator !== 'number' ||
        !Number.isInteger(denominator) ||
        denominator < MIN_DENOMINATOR ||
        denominator > MAX_DENOMINATOR
      ) {
        return state
      }
      const current = state[action.bar]
      if (current.denominator === denominator) return state
      return withBar(state, action.bar, {
        denominator,
        numerator: Math.min(current.numerator, denominator),
      })
    }
    case 'setNumerator': {
      if (!isBar(action.bar)) return state
      const numerator = action.numerator
      const current = state[action.bar]
      if (
        typeof numerator !== 'number' ||
        !Number.isInteger(numerator) ||
        numerator < 0 ||
        numerator > current.denominator
      ) {
        return state
      }
      if (current.numerator === numerator) return state
      return withBar(state, action.bar, { ...current, numerator })
    }
    case 'shadePart': {
      if (!isBar(action.bar)) return state
      const index = action.index
      const current = state[action.bar]
      if (
        typeof index !== 'number' ||
        !Number.isInteger(index) ||
        index < 1 ||
        index > current.denominator
      ) {
        return state
      }
      const numerator = current.numerator === index ? index - 1 : index
      return withBar(state, action.bar, { ...current, numerator })
    }
    default:
      return state
  }
}
