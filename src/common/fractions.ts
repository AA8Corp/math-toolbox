export interface Fraction {
  numerator: number
  denominator: number
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const next = x % y
    x = y
    y = next
  }
  return x
}

export function simplify(numerator: number, denominator: number): Fraction {
  if (denominator === 0) return { numerator: 0, denominator: 1 }
  const divisor = gcd(numerator, denominator)
  if (divisor === 0) return { numerator: 0, denominator: 1 }
  return {
    numerator: numerator / divisor,
    denominator: denominator / divisor,
  }
}

/** -1 when a is smaller, 0 when equal, 1 when a is larger. */
export function compareFractions(a: Fraction, b: Fraction): -1 | 0 | 1 {
  const left = a.numerator * b.denominator
  const right = b.numerator * a.denominator
  if (left === right) return 0
  return left < right ? -1 : 1
}
