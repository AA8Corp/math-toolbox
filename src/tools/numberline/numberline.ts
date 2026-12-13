import type { ToolAction } from '../../types'
import { plainInteger, spokenInteger } from '../../common/integers'

export const NUMBER_LINE_MIN = -10
export const NUMBER_LINE_MAX = 10
export const NUMBER_LINE_MAX_STEP = 10

export interface NumberJump {
  id: number
  from: number
  delta: number
}

export interface NumberLineState {
  position: number
  jumps: NumberJump[]
  nextJumpId: number
  step: number
  notice: string | null
}

export const numberLineInitialState: NumberLineState = {
  position: 0,
  jumps: [],
  nextJumpId: 1,
  step: 1,
  notice: null,
}

export function numberLineEquation(state: NumberLineState): string {
  if (state.jumps.length === 0) {
    return `The point is at ${spokenInteger(state.position)}.`
  }
  const start = state.jumps[0]?.from ?? state.position
  const terms = state.jumps.map((jump) =>
    jump.delta >= 0 ? `+ ${jump.delta}` : `\u2212 ${Math.abs(jump.delta)}`,
  )
  return `${plainInteger(start)} ${terms.join(' ')} = ${plainInteger(state.position)}`
}

export function describeNumberLine(state: NumberLineState): string {
  const equation = numberLineEquation(state)
  const notice = state.notice ? ` ${state.notice}` : ''
  if (state.jumps.length === 0) {
    return `${equation} Jump size is ${state.step}.${notice}`
  }
  return `Equation: ${equation}. Jump size is ${state.step}.${notice}`
}

function isIntegerInRange(
  value: unknown,
  min: number,
  max: number,
): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  )
}

export function numberLineReducer(
  state: NumberLineState,
  action: ToolAction,
): NumberLineState {
  switch (action.type) {
    case 'setStep': {
      if (!isIntegerInRange(action.step, 1, NUMBER_LINE_MAX_STEP)) return state
      if (action.step === state.step) return state
      return { ...state, step: action.step }
    }
    case 'jump': {
      if (action.direction !== 'add' && action.direction !== 'subtract') {
        return state
      }
      const delta = action.direction === 'add' ? state.step : -state.step
      const next = state.position + delta
      if (next < NUMBER_LINE_MIN || next > NUMBER_LINE_MAX) {
        return {
          ...state,
          notice: `That jump would land on ${plainInteger(next)}, which is off the line. The line goes from ${plainInteger(NUMBER_LINE_MIN)} to ${plainInteger(NUMBER_LINE_MAX)}.`,
        }
      }
      return {
        ...state,
        position: next,
        jumps: [
          ...state.jumps,
          { id: state.nextJumpId, from: state.position, delta },
        ],
        nextJumpId: state.nextJumpId + 1,
        notice: null,
      }
    }
    case 'place': {
      if (typeof action.value !== 'number' || !Number.isInteger(action.value)) {
        return state
      }
      if (action.value < NUMBER_LINE_MIN || action.value > NUMBER_LINE_MAX) {
        const edge =
          action.value < NUMBER_LINE_MIN ? NUMBER_LINE_MIN : NUMBER_LINE_MAX
        return {
          ...state,
          notice: `The line stops at ${plainInteger(edge)}.`,
        }
      }
      if (
        action.value === state.position &&
        state.jumps.length === 0 &&
        state.notice === null
      ) {
        return state
      }
      return {
        ...state,
        position: action.value,
        jumps: [],
        notice: null,
      }
    }
    case 'undo': {
      const last = state.jumps[state.jumps.length - 1]
      if (!last) return state
      return {
        ...state,
        position: last.from,
        jumps: state.jumps.slice(0, -1),
        notice: null,
      }
    }
    case 'reset': {
      if (
        state.position === numberLineInitialState.position &&
        state.jumps.length === 0 &&
        state.notice === null
      ) {
        return state
      }
      return {
        ...numberLineInitialState,
        step: state.step,
        nextJumpId: state.nextJumpId,
      }
    }
    default:
      return state
  }
}
