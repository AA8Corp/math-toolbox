import { describe, expect, it } from 'vitest'
import { landingBounce, pixelRatioCap } from './motion'

describe('fraction lab motion', () => {
  it('settles with one small bounce', () => {
    expect(landingBounce(0, false)).toBe(0)
    expect(landingBounce(0.12, false)).toBeGreaterThan(0)
    expect(landingBounce(0.5, false)).toBe(0)
  })

  it('stays still when motion is reduced', () => {
    expect(landingBounce(0.12, true)).toBe(0)
  })

  it('caps the pixel ratio on low-memory devices', () => {
    expect(pixelRatioCap(2)).toBe(1)
    expect(pixelRatioCap(1)).toBe(1)
    expect(pixelRatioCap(4)).toBe(1.5)
    expect(pixelRatioCap(undefined)).toBe(1.5)
  })
})
