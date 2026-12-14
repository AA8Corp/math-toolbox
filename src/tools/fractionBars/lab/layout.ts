import { TABLE_ORIGIN, UNIT } from './fractionLab'

/** Length of one whole bar in world units. */
export const WHOLE_LENGTH = 4.2
export const CELL_SIZE = WHOLE_LENGTH / UNIT
export const LANE_SPACING = 1.48
export const BLOCK_HEIGHT = 0.48
export const BLOCK_DEPTH = 1.02

export function worldX(cell: number, span: number): number {
  return (cell + span / 2 - TABLE_ORIGIN) * CELL_SIZE
}

export function worldZ(lane: number): number {
  return (lane - 1) * LANE_SPACING
}

/** Cell coordinate of a point on the table, not a block's left edge. */
export function cellAtWorld(x: number): number {
  return x / CELL_SIZE + TABLE_ORIGIN
}

export function laneFromWorld(z: number): number {
  return z / LANE_SPACING + 1
}
