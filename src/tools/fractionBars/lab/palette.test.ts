import { describe, expect, it } from 'vitest'
import { DENOM_STYLES } from './palette'

function channel(value: number): number {
  const scaled = value / 255
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const value = Number.parseInt(hex.slice(1), 16)
  const red = channel((value >> 16) & 255)
  const green = channel((value >> 8) & 255)
  const blue = channel(value & 255)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

describe('fraction block colors', () => {
  it('keeps the printed fraction readable on each tile', () => {
    for (const style of DENOM_STYLES) {
      expect(
        contrast(style.ink, style.fill),
        style.plural,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
})
