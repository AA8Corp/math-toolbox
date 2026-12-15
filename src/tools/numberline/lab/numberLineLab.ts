import {
  NUMBER_LINE_MAX,
  NUMBER_LINE_MAX_STEP,
  NUMBER_LINE_MIN,
} from '../numberline'

/** World units between whole numbers on the 3D line. */
export const TICK_SPACING = 0.86

/** Default view sits this far above the table, so the line has a top and a front. */
export const LINE_ELEVATION = (62 * Math.PI) / 180
export const LINE_FOV = 42

export interface LineCamera {
  fov: number
  distance: number
  position: [number, number, number]
}

/**
 * Frame −10 through 10. Distance depends on the view size so a phone and a
 * tablet both keep the whole line in view. The angle stays steep either way.
 */
export function lineCamera(viewWidth: number, viewHeight: number): LineCamera {
  const aspect = Math.max(viewWidth, 1) / Math.max(viewHeight, 1)
  const halfLine = 10 * TICK_SPACING + 1.35
  const vHalf = ((LINE_FOV / 2) * Math.PI) / 180
  const hHalf = Math.atan(Math.tan(vHalf) * Math.max(aspect, 0.35))
  const distance = (halfLine / Math.tan(hHalf)) * 1.04
  return {
    fov: LINE_FOV,
    distance,
    position: [
      0,
      Math.sin(LINE_ELEVATION) * distance,
      Math.cos(LINE_ELEVATION) * distance,
    ],
  }
}

/** Degrees above the table. 0 is edge-on. 90 is straight down. */
export function cameraElevationDegrees(
  position: [number, number, number],
): number {
  return (Math.atan2(position[1], position[2]) * 180) / Math.PI
}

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
  negative: { fill: '#dbeafe', ink: '#0f172a', beam: '#2563eb' },
  positive: { fill: '#ffedd5', ink: '#0f172a', beam: '#ea580c' },
  zero: { fill: '#ffffff', ink: '#0f172a', beam: '#7c3aed' },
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
