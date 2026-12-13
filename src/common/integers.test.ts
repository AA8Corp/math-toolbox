import { describe, expect, it } from 'vitest'
import { integersBetween, plainInteger, spokenInteger } from './integers'

describe('integers', () => {
  it('speaks positives, negatives, and zero', () => {
    expect(spokenInteger(0)).toBe('zero')
    expect(spokenInteger(4)).toBe('positive 4')
    expect(spokenInteger(-3)).toBe('negative 3')
  })

  it('writes a minus sign only for negatives', () => {
    expect(plainInteger(0)).toBe('0')
    expect(plainInteger(4)).toBe('4')
    expect(plainInteger(-3)).toBe('\u22123')
  })

  it('lists every integer from min to max', () => {
    expect(integersBetween(-1, 2)).toEqual([-1, 0, 1, 2])
  })
})
