import { describe, expect, it } from 'vitest'
import {
  TICK_SPACING,
  arcHeight,
  cameraElevationDegrees,
  lineCamera,
  plateFor,
  platePalette,
  previewJump,
  tickX,
} from './numberLineLab'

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

describe('number line lab', () => {
  it('snaps a drag to a whole-number jump', () => {
    expect(previewJump(0, tickX(4))).toEqual({
      delta: 4,
      landing: 4,
      off: false,
    })
    expect(previewJump(0, tickX(0.2)).delta).toBe(0)
  })

  it('caps the jump and flags a landing past the ends', () => {
    expect(previewJump(8, tickX(40))).toEqual({
      delta: 10,
      landing: 18,
      off: true,
    })
    expect(previewJump(-10, tickX(-40))).toEqual({
      delta: -10,
      landing: -20,
      off: true,
    })
  })

  it('raises longer jumps higher', () => {
    expect(arcHeight(4)).toBeGreaterThan(arcHeight(1))
    expect(arcHeight(-4)).toBe(arcHeight(4))
  })

  it('looks down on the whole line from a phone and a tablet', () => {
    for (const [width, height] of [
      [390, 440],
      [1024, 520],
    ] as const) {
      const camera = lineCamera(width, height)
      expect(cameraElevationDegrees(camera.position)).toBeGreaterThan(45)
      const aspect = width / height
      const vHalf = ((camera.fov / 2) * Math.PI) / 180
      const hHalf = Math.atan(Math.tan(vHalf) * aspect)
      const halfWidth = camera.distance * Math.tan(hHalf)
      expect(halfWidth).toBeGreaterThan(10 * TICK_SPACING + 0.8)
    }
  })

  it('keeps number plates readable', () => {
    for (const plate of [
      platePalette.negative,
      platePalette.positive,
      platePalette.zero,
    ]) {
      expect(contrast(plate.ink, plate.fill)).toBeGreaterThanOrEqual(4.5)
    }
    expect(plateFor(-3).beam).toBe(platePalette.negative.beam)
    expect(plateFor(0).ink).toBe(platePalette.zero.ink)
    expect(plateFor(2).fill).toBe(platePalette.positive.fill)
  })
})
