import { describe, expect, it } from 'vitest'
import { compareFractions, gcd, simplify } from './fractions'

describe('fractions', () => {
  it('finds the greatest common divisor', () => {
    expect(gcd(12, 8)).toBe(4)
    expect(gcd(7, 3)).toBe(1)
    expect(gcd(0, 5)).toBe(5)
    expect(gcd(-4, 6)).toBe(2)
  })

  it('simplifies fractions', () => {
    expect(simplify(2, 4)).toEqual({ numerator: 1, denominator: 2 })
    expect(simplify(0, 4)).toEqual({ numerator: 0, denominator: 1 })
    expect(simplify(3, 9)).toEqual({ numerator: 1, denominator: 3 })
    expect(simplify(4, 4)).toEqual({ numerator: 1, denominator: 1 })
  })

  it('compares fractions with different denominators', () => {
    expect(
      compareFractions(
        { numerator: 1, denominator: 2 },
        { numerator: 1, denominator: 3 },
      ),
    ).toBe(1)
    expect(
      compareFractions(
        { numerator: 1, denominator: 2 },
        { numerator: 2, denominator: 4 },
      ),
    ).toBe(0)
    expect(
      compareFractions(
        { numerator: 1, denominator: 4 },
        { numerator: 1, denominator: 3 },
      ),
    ).toBe(-1)
  })
})
