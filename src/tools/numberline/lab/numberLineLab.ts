import {
  NUMBER_LINE_MAX,
  NUMBER_LINE_MAX_STEP,
  NUMBER_LINE_MIN,
} from '../numberline'

/** World units between whole numbers on the 3D line. */
export const TICK_SPACING = 0.86

export function tickX(value: number): number {
  return value * TICK_SPACING
}

/** How high a jump arc rises. Longer jumps make a taller hop. */
export function arcHeight(delta: number): number {
  return 0.36 + Math.min(Math.abs(delta), NUMBER_LINE_MAX_STEP) * 0.12
}

export interface JumpPreview {
  delta: number
  landing: number
  off: boolean
}

/**
 * Turn a drag along the line into a jump. The landing snaps to a whole
 * number, and the jump size stays within the same limit as the buttons.
 */
export function previewJump(position: number, worldX: number): JumpPreview {
  if (!Number.isFinite(position) || !Number.isFinite(worldX)) {
    return { delta: 0, landing: position, off: false }
  }
  const nearest = Math.round(worldX / TICK_SPACING)
  let delta = nearest - position
  if (delta === 0) return { delta: 0, landing: position, off: false }
  const sign = delta > 0 ? 1 : -1
  if (Math.abs(delta) > NUMBER_LINE_MAX_STEP) {
    delta = sign * NUMBER_LINE_MAX_STEP
  }
  const landing = position + delta
  return {
    delta,
    landing,
    off: landing < NUMBER_LINE_MIN || landing > NUMBER_LINE_MAX,
  }
}

export const platePalette = {
  negative: { fill: '#dbeafe', ink: '#1e3a8a', beam: '#2563eb' },
  positive: { fill: '#ffedd5', ink: '#9a3412', beam: '#ea580c' },
  zero: { fill: '#ffffff', ink: '#4c1d95', beam: '#7c3aed' },
} as const

export function plateFor(value: number): {
  fill: string
  ink: string
  beam: string
} {
  if (value < 0) return platePalette.negative
  if (value > 0) return platePalette.positive
  return platePalette.zero
}

/** Draw at most this many arcs so a long equation stays light on a phone. */
export const MAX_VISIBLE_ARCS = 8
