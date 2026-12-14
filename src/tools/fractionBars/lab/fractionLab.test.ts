import { describe, expect, it } from 'vitest'
import { worldX } from './layout'
import {
  TABLE_ORIGIN,
  barLabel,
  focusComparison,
  fractionLabInitialState,
  fractionLabReducer,
  pieceLabels,
  pieceSpan,
  type FractionLabState,
  type LabPiece,
} from './fractionLab'

function idNamed(state: FractionLabState, name: string): string {
  const labels = pieceLabels(state.pieces)
  const found = [...labels.entries()].find(([, label]) => label === name)
  if (!found) throw new Error(`No block named ${name}`)
  return found[0]
}

describe('fraction lab', () => {
  it('starts with two whole bars', () => {
    expect(fractionLabInitialState.pieces).toHaveLength(2)
    expect(fractionLabInitialState.announcement).toMatch(/Two whole bars/)
    const front = fractionLabInitialState.pieces.find((piece) => piece.z === 1)
    expect(front).toBeDefined()
    expect(
      pieceLabels(fractionLabInitialState.pieces).get(front?.id ?? ''),
    ).toBe('Whole bar 1')
  })

  it('centers the 2/4 example on the table', () => {
    const span = pieceSpan(2)
    const x = TABLE_ORIGIN - span / 2
    expect(worldX(x, span)).toBeCloseTo(0)
  })

  it('splits a whole into halves that fill the same space', () => {
    const whole = fractionLabInitialState.pieces.find((piece) => piece.z === 1)
    if (!whole) throw new Error('missing whole')
    const next = fractionLabReducer(fractionLabInitialState, {
      type: 'split',
      id: whole.id,
      parts: 2,
    })
    const halves = next.pieces.filter((piece) => piece.denominator === 2)
    expect(halves).toHaveLength(2)
    expect(halves[0]?.x).toBe(whole.x)
    expect(halves[1]?.x).toBe(whole.x + pieceSpan(2))
    expect(next.announcement).toBe('Split into 2 halves.')
    expect(fractionLabInitialState.pieces).toHaveLength(2)
    expect(fractionLabInitialState.pieces[0]?.x).toBe(24)
  })

  it('rejects a split the set cannot make', () => {
    const fifth: FractionLabState = {
      ...fractionLabInitialState,
      pieces: [{ id: 'b9', denominator: 5, x: 0, z: 1, level: 0 }],
      selectedId: 'b9',
    }
    const next = fractionLabReducer(fifth, {
      type: 'split',
      id: 'b9',
      parts: 3,
    })
    expect(next).toBe(fifth)
  })

  it('stacks two fourths on a half and says they match', () => {
    let state = fractionLabReducer(fractionLabInitialState, {
      type: 'select',
      id: idNamed(fractionLabInitialState, 'Whole bar 1'),
    })
    state = fractionLabReducer(state, {
      type: 'split',
      id: state.selectedId ?? '',
      parts: 2,
    })
    state = fractionLabReducer(state, {
      type: 'select',
      id: idNamed(state, 'Half 2'),
    })
    state = fractionLabReducer(state, {
      type: 'nudge',
      id: state.selectedId ?? '',
      direction: 'row',
    })
    state = fractionLabReducer(state, {
      type: 'split',
      id: state.selectedId ?? '',
      parts: 2,
    })
    state = fractionLabReducer(state, {
      type: 'stack',
      id: state.selectedId ?? '',
    })
    expect(state.announcement).toMatch(/1\/4 is smaller than 1\/2 by 1\/4/)
    state = fractionLabReducer(state, {
      type: 'select',
      id: idNamed(state, 'Fourth 1'),
    })
    state = fractionLabReducer(state, {
      type: 'stack',
      id: state.selectedId ?? '',
    })
    expect(state.announcement).toBe('2/4 equals 1/2. They are the same amount.')
    expect(state.tone).toBe('equal')
  })

  it('shows the overhang when the top is bigger', () => {
    const pieces: LabPiece[] = [
      { id: 'h', denominator: 2, x: 120, z: 1, level: 0 },
      { id: 'a', denominator: 4, x: 120, z: 1, level: 1 },
      { id: 'b', denominator: 4, x: 150, z: 1, level: 1 },
      { id: 'c', denominator: 4, x: 180, z: 1, level: 1 },
    ]
    const comparison = focusComparison(pieces, 'c')
    expect(comparison?.message).toBe('3/4 is bigger than 1/2 by 1/4.')
    expect(comparison?.gap).toMatchObject({ kind: 'more', cells: 30, x: 180 })
    expect(comparison?.matched).toBe(false)
  })

  it('shows the shortfall when the top is smaller', () => {
    const pieces: LabPiece[] = [
      { id: 'h', denominator: 2, x: 120, z: 1, level: 0 },
      { id: 't', denominator: 3, x: 120, z: 1, level: 1 },
    ]
    const comparison = focusComparison(pieces, 't')
    expect(comparison?.message).toBe('1/3 is smaller than 1/2 by 1/6.')
    expect(comparison?.gap).toMatchObject({ kind: 'less', cells: 20 })
  })

  it('asks for the left edges when the rows are not lined up', () => {
    const pieces: LabPiece[] = [
      { id: 'h', denominator: 2, x: 120, z: 1, level: 0 },
      { id: 'u', denominator: 2, x: 140, z: 1, level: 1 },
    ]
    const comparison = focusComparison(pieces, 'u')
    expect(comparison?.aligned).toBe(false)
    expect(comparison?.message).toMatch(/Line up the left sides/)
    expect(comparison?.matched).toBe(false)
  })

  it('names a mixed row from left to right', () => {
    expect(
      barLabel([
        { id: 'a', denominator: 2, x: 0, z: 0, level: 0 },
        { id: 'b', denominator: 4, x: 60, z: 0, level: 0 },
      ]),
    ).toBe('1/2 + 1/4')
  })

  it('loads the 2/4 on 1/2 example', () => {
    const next = fractionLabReducer(fractionLabInitialState, {
      type: 'example',
    })
    expect(next.announcement).toBe('2/4 equals 1/2. They are the same amount.')
    expect(next.tone).toBe('equal')
    expect(next.pieces.filter((piece) => piece.level === 1)).toHaveLength(2)
  })

  it('drops a block that lost its support', () => {
    const stacked = fractionLabReducer(fractionLabInitialState, {
      type: 'example',
    })
    const half = stacked.pieces.find((piece) => piece.denominator === 2)
    if (!half) throw new Error('missing half')
    const next = fractionLabReducer(stacked, { type: 'remove', id: half.id })
    expect(next.pieces.every((piece) => piece.level === 0)).toBe(true)
  })

  it('does not add a whole when the table is full', () => {
    const pieces: LabPiece[] = Array.from({ length: 36 }, (_, index) => ({
      id: `p${index}`,
      denominator: 12,
      x: (index % 12) * 10,
      z: index % 3,
      level: 0,
    }))
    const full: FractionLabState = {
      ...fractionLabInitialState,
      pieces,
      nextId: 40,
    }
    const next = fractionLabReducer(full, { type: 'addWhole' })
    expect(next.announcement).toMatch(/table is full/i)
    expect(next.pieces).toBe(pieces)
  })
})
