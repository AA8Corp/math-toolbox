import { describe, expect, it } from 'vitest'
import {
  NUMBER_LINE_MAX,
  describeNumberLine,
  numberLineEquation,
  numberLineInitialState,
  numberLineReducer,
} from './numberline'

describe('number line reducer', () => {
  it('records an addition jump', () => {
    const state = numberLineReducer(numberLineInitialState, {
      type: 'jump',
      direction: 'add',
    })
    expect(state.position).toBe(1)
    expect(numberLineEquation(state)).toBe('0 + 1 = 1')
    expect(describeNumberLine(state)).toMatch(/Jump size is 1/)
  })

  it('uses the jump size and can subtract', () => {
    let state = numberLineReducer(numberLineInitialState, {
      type: 'setStep',
      step: 4,
    })
    state = numberLineReducer(state, { type: 'jump', direction: 'add' })
    state = numberLineReducer(state, { type: 'jump', direction: 'subtract' })
    expect(numberLineEquation(state)).toBe('0 + 4 \u2212 4 = 0')
    expect(state.position).toBe(0)
  })

  it('refuses a jump that would leave the line', () => {
    const atEnd = numberLineReducer(numberLineInitialState, {
      type: 'place',
      value: NUMBER_LINE_MAX,
    })
    const blocked = numberLineReducer(atEnd, { type: 'jump', direction: 'add' })
    expect(blocked.position).toBe(NUMBER_LINE_MAX)
    expect(blocked.notice).toMatch(/off the line/)
    expect(blocked.jumps).toEqual([])
  })

  it('places a start and clears earlier jumps', () => {
    const jumped = numberLineReducer(numberLineInitialState, {
      type: 'jump',
      direction: 'add',
    })
    const placed = numberLineReducer(jumped, { type: 'place', value: -3 })
    expect(placed.position).toBe(-3)
    expect(placed.jumps).toEqual([])
    expect(numberLineEquation(placed)).toBe('The point is at negative 3.')
  })

  it('undoes the last jump and reset keeps the jump size', () => {
    let state = numberLineReducer(numberLineInitialState, {
      type: 'setStep',
      step: 3,
    })
    state = numberLineReducer(state, { type: 'jump', direction: 'subtract' })
    state = numberLineReducer(state, { type: 'undo' })
    expect(state.position).toBe(0)
    expect(state.jumps).toEqual([])
    expect(state.step).toBe(3)

    state = numberLineReducer(state, { type: 'jump', direction: 'add' })
    state = numberLineReducer(state, { type: 'reset' })
    expect(state.position).toBe(0)
    expect(state.step).toBe(3)
  })

  it('does not mutate the previous state', () => {
    const next = numberLineReducer(numberLineInitialState, {
      type: 'jump',
      direction: 'add',
    })
    expect(numberLineInitialState.jumps).toEqual([])
    expect(next).not.toBe(numberLineInitialState)
  })
})
