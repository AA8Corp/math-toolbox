import { describe, expect, it } from 'vitest'
import {
  comparisonSentence,
  describeFractionBars,
  fractionBarsInitialState,
  fractionBarsReducer,
  fractionReadout,
} from './fractionBars'

describe('fraction bars reducer', () => {
  it('starts with two equal quarters', () => {
    expect(fractionReadout(fractionBarsInitialState.left)).toBe('1/4')
    expect(comparisonSentence(fractionBarsInitialState)).toBe(
      'Bar A (1/4) is equal to Bar B (1/4).',
    )
  })

  it('simplifies after shading and compares the bars', () => {
    const shaded = fractionBarsReducer(fractionBarsInitialState, {
      type: 'setNumerator',
      bar: 'left',
      numerator: 2,
    })
    expect(fractionReadout(shaded.left)).toBe('2/4 = 1/2')
    expect(comparisonSentence(shaded)).toBe(
      'Bar A (2/4 = 1/2) is greater than Bar B (1/4).',
    )
    expect(describeFractionBars(shaded)).toMatch(/Bar A shows 2 of 4/)
  })

  it('toggles a part and clamps the numerator when the denominator shrinks', () => {
    let state = fractionBarsReducer(fractionBarsInitialState, {
      type: 'setNumerator',
      bar: 'left',
      numerator: 3,
    })
    state = fractionBarsReducer(state, {
      type: 'shadePart',
      bar: 'left',
      index: 3,
    })
    expect(state.left.numerator).toBe(2)

    state = fractionBarsReducer(state, {
      type: 'setDenominator',
      bar: 'left',
      denominator: 1,
    })
    expect(state.left).toEqual({ denominator: 1, numerator: 1 })
  })

  it('rejects denominators outside 1 to 12', () => {
    const same = fractionBarsReducer(fractionBarsInitialState, {
      type: 'setDenominator',
      bar: 'right',
      denominator: 13,
    })
    expect(same).toBe(fractionBarsInitialState)
  })

  it('does not mutate the previous bars', () => {
    const next = fractionBarsReducer(fractionBarsInitialState, {
      type: 'setNumerator',
      bar: 'right',
      numerator: 0,
    })
    expect(fractionBarsInitialState.right.numerator).toBe(1)
    expect(next.left).toBe(fractionBarsInitialState.left)
  })
})
