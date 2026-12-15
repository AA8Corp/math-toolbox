import { describe, expect, it } from 'vitest'
import {
  NUDGE_STEP,
  chipPalette,
  counterMatInitialState,
  counterMatReducer,
  displayEquation,
  matEquation,
  planPlacement,
  slotPosition,
  stackHeight,
  storyIsDone,
  zeroPairCount,
} from './counterMat'

function channel(value: number): number {
  const scaled = value / 255
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4
}

function contrast(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    const value = Number.parseInt(hex.slice(1), 16)
    const red = channel((value >> 16) & 255)
    const green = channel((value >> 8) & 255)
    const blue = channel(value & 255)
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
  }
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

describe('counter mat', () => {
  it('keeps chip labels readable', () => {
    expect(
      contrast(chipPalette.positive.ink, chipPalette.positive.fill),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(chipPalette.negative.ink, chipPalette.negative.fill),
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('adds chips apart, then pairs them when they touch', () => {
    const yellow = counterMatReducer(counterMatInitialState, {
      type: 'add',
      color: 'positive',
    })
    const both = counterMatReducer(yellow, { type: 'add', color: 'negative' })
    expect(matEquation(both)).toBe('1 + (\u22121) = 0')
    expect(zeroPairCount(both.chips)).toBe(0)
    expect(both.announcement).toBe('Added a red chip.')
    expect(counterMatInitialState.chips).toEqual([])

    const red = both.chips.find((chip) => chip.color === 'negative')
    expect(red).toBeDefined()
    const paired = counterMatReducer(both, {
      type: 'nudge',
      id: red?.id ?? 0,
      direction: 'left',
    })
    expect(zeroPairCount(paired.chips)).toBe(1)
    expect(paired.announcement).toMatch(/made a zero pair/)
    expect(matEquation(paired)).toBe('1 + (\u22121) = 0')
    expect(NUDGE_STEP).toBeGreaterThan(0)
  })

  it('adds a zero pair without changing the value, then clears it', () => {
    const start = counterMatReducer(counterMatInitialState, {
      type: 'add',
      color: 'positive',
    })
    const withPair = counterMatReducer(start, { type: 'addPair' })
    expect(matEquation(withPair)).toBe('2 + (\u22121) = 1')
    expect(zeroPairCount(withPair.chips)).toBe(1)
    const cleared = counterMatReducer(withPair, { type: 'clearPairs' })
    expect(cleared.chips).toHaveLength(1)
    expect(matEquation(cleared)).toBe('1')
    expect(cleared.announcement).toMatch(/Cleared 1 zero pair/)
  })

  it('flips a chip from positive to negative', () => {
    const added = counterMatReducer(counterMatInitialState, {
      type: 'add',
      color: 'positive',
    })
    const id = added.chips[0]?.id ?? 0
    const flipped = counterMatReducer(added, { type: 'flip', id })
    expect(flipped.chips[0]?.color).toBe('negative')
    expect(matEquation(flipped)).toBe('\u22121')
    expect(flipped.announcement).toMatch(/Flipped it to a red/)
  })

  it('stacks same-color chips and will not steal a chip from a pair', () => {
    let state = counterMatInitialState
    state = counterMatReducer(state, { type: 'add', color: 'positive' })
    state = counterMatReducer(state, { type: 'add', color: 'positive' })
    const top = state.chips[1]
    expect(top).toBeDefined()
    state = counterMatReducer(state, {
      type: 'nudge',
      id: top?.id ?? 0,
      direction: 'left',
    })
    const stacked = state.chips.find((chip) => chip.id === top?.id)
    expect(stacked).toBeDefined()
    expect(stackHeight(state.chips, stacked ?? state.chips[0])).toBe(1)

    const paired = counterMatReducer(counterMatInitialState, {
      type: 'addPair',
    })
    const extra = counterMatReducer(paired, { type: 'add', color: 'positive' })
    const loose = extra.chips.find((chip) => chip.pairId === null)
    const red = extra.chips.find((chip) => chip.color === 'negative')
    expect(loose && red).toBeTruthy()
    const plan = planPlacement(
      extra.chips,
      loose?.id ?? 0,
      red?.x ?? 0,
      red?.z ?? 0,
    )
    expect(plan.pairWith).toBeNull()
  })

  it('walks through 2 − 3 with Next and ends on one red chip', () => {
    let state = counterMatReducer(counterMatInitialState, { type: 'example' })
    expect(state.announcement).toBe('Start with 2 yellow chips.')
    expect(displayEquation(state)).toBe('2')
    expect(state.chips).toHaveLength(2)
    expect(storyIsDone(state)).toBe(false)

    state = counterMatReducer(state, { type: 'next' })
    expect(state.announcement).toMatch(/only have 2/)
    expect(state.chips).toHaveLength(2)

    state = counterMatReducer(state, { type: 'next' })
    expect(state.announcement).toMatch(/zero pair/)
    expect(displayEquation(state)).toBe('3 + (\u22121) = 2')
    expect(zeroPairCount(state.chips)).toBe(1)
    expect(state.chips).toHaveLength(4)

    state = counterMatReducer(state, { type: 'next' })
    expect(state.announcement).toBe('Take away the 3 yellow chips.')
    expect(state.chips).toHaveLength(1)
    expect(state.chips[0]?.color).toBe('negative')

    state = counterMatReducer(state, { type: 'next' })
    expect(state.announcement).toBe(
      '1 red chip is left. So 2 \u2212 3 = \u22121.',
    )
    expect(displayEquation(state)).toBe('2 \u2212 3 = \u22121')
    expect(storyIsDone(state)).toBe(true)
    expect(state.sound).toBe('success')
    expect(counterMatReducer(state, { type: 'next' })).toBe(state)
  })

  it('stops the 2 − 3 story if a chip is removed', () => {
    const shown = counterMatReducer(counterMatInitialState, { type: 'example' })
    const startId = shown.chips[0]?.id ?? 0
    const stopped = counterMatReducer(shown, { type: 'remove', id: startId })
    expect(stopped.lesson).toBeNull()
    expect(stopped.announcement).toMatch(/story stopped/)
    expect(displayEquation(stopped)).toBe(matEquation(stopped))
  })

  it('stops at the same chip limit as the simple mat', () => {
    let state = counterMatInitialState
    for (let count = 0; count < 23; count += 1) {
      state = counterMatReducer(state, { type: 'add', color: 'negative' })
    }
    expect(state.chips).toHaveLength(20)
    expect(state.announcement).toMatch(/full at 20/)
    expect(slotPosition(0).x).not.toBe(slotPosition(1).x)
  })

  it('ignores a missing chip', () => {
    expect(
      counterMatReducer(counterMatInitialState, {
        type: 'remove',
        id: 4,
      }),
    ).toBe(counterMatInitialState)
  })
})
