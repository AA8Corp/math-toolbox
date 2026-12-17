import { describe, expect, it } from 'vitest'
import {
  MAX_COUNTERS,
  counterCount,
  counterEquation,
  countersInitialState,
  countersReducer,
  describeCounters,
} from './counters'

describe('counters reducer', () => {
  it('starts empty at zero', () => {
    expect(describeCounters(countersInitialState)).toMatch(/value is zero/i)
    expect(counterCount(countersInitialState)).toBe(
      'The mat is empty. The value is 0.',
    )
    expect(counterEquation(countersInitialState)).toBe('0')
  })

  it('adds positive and negative counters and cancels zero pairs', () => {
    let state = countersInitialState
    state = countersReducer(state, { type: 'add', color: 'positive' })
    state = countersReducer(state, { type: 'add', color: 'positive' })
    state = countersReducer(state, { type: 'add', color: 'negative' })
    expect(counterEquation(state)).toBe('2 + (\u22121) = 1')
    expect(counterCount(state)).toBe(
      '2 yellow, 1 red. 1 zero pair cancels out. 1 yellow left, so the value is 1.',
    )
    expect(describeCounters(state)).toBe(counterCount(state))
    expect(countersInitialState.pieces).toEqual([])
  })

  it('removes one counter by id', () => {
    const added = countersReducer(countersInitialState, {
      type: 'add',
      color: 'positive',
    })
    const piece = added.pieces[0]
    expect(piece).toBeDefined()
    const removed = countersReducer(added, { type: 'remove', id: piece?.id })
    expect(removed.pieces).toEqual([])
    expect(removed.nextId).toBe(added.nextId)
  })

  it('ignores adds once the mat is full', () => {
    let state = countersInitialState
    for (let count = 0; count < MAX_COUNTERS + 3; count += 1) {
      state = countersReducer(state, { type: 'add', color: 'negative' })
    }
    expect(state.pieces).toHaveLength(MAX_COUNTERS)
    expect(describeCounters(state)).toMatch(/mat is full/i)
  })

  it('clears the mat without reusing ids', () => {
    const added = countersReducer(countersInitialState, {
      type: 'add',
      color: 'positive',
    })
    const cleared = countersReducer(added, { type: 'clear' })
    expect(cleared.pieces).toEqual([])
    expect(cleared.nextId).toBe(added.nextId)
  })

  it('ignores unknown actions', () => {
    expect(countersReducer(countersInitialState, { type: 'nope' })).toBe(
      countersInitialState,
    )
  })
})
