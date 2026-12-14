import { describe, expect, it } from 'vitest'
import { toolColors } from './toolColors'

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

describe('tool colors', () => {
  it('keeps text on counters at WCAG AA', () => {
    expect(
      contrast(toolColors.positiveInk, toolColors.positiveFill),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(toolColors.negativeInk, toolColors.negativeFill),
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps bar fills visible against the page', () => {
    expect(contrast(toolColors.barA, toolColors.page)).toBeGreaterThanOrEqual(3)
    expect(contrast(toolColors.barB, toolColors.page)).toBeGreaterThanOrEqual(3)
    expect(
      contrast(toolColors.barEdge, toolColors.page),
    ).toBeGreaterThanOrEqual(3)
    expect(
      contrast(toolColors.negativeInk, toolColors.barA),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(toolColors.negativeInk, toolColors.barB),
    ).toBeGreaterThanOrEqual(4.5)
  })
})
