import {
  compareFractions,
  simplify,
  type Fraction,
} from '../../../common/fractions'
import { denomStyle } from './palette'

/**
 * Fraction blocks live on a grid of 120 cells per whole bar.
 * 120 is divisible by 2, 3, 4, 5, 6, 8, 10, and 12, so every tile
 * in the set has an integer width and can sit flush against the others.
 */
export const UNIT = 120
export const TABLE_CELLS = 300
export const TABLE_ORIGIN = 150
export const LANES = 3
export const MAX_LEVEL = 1
export const MAX_PIECES = 36
const SNAP_CELLS = 14

const OPENING =
  'Two whole bars are on the table. Tap a bar, or choose one below, then split it into equal parts.'

export interface LabPiece {
  id: string
  denominator: number
  /** Left edge, in cells. */
  x: number
  /** Lane on the table, 0, 1, or 2. */
  z: number
  /** 0 is the table. 1 is stacked on another row. */
  level: number
}

export interface LabBar {
  pieces: LabPiece[]
  lane: number
  level: number
  x: number
  cells: number
  label: string
  value: Fraction
}

export interface LabGap {
  x: number
  cells: number
  level: number
  lane: number
  kind: 'more' | 'less'
}

export interface LabComparison {
  lower: LabBar
  upper: LabBar
  relation: -1 | 0 | 1
  aligned: boolean
  matched: boolean
  message: string
  gap: LabGap | null
}

export type LabTone = 'info' | 'equal' | 'more' | 'less'
export type LabSound = 'none' | 'snap' | 'success' | 'split' | 'pop'

export interface FractionLabState {
  pieces: LabPiece[]
  selectedId: string | null
  nextId: number
  announcement: string
  tone: LabTone
  sound: LabSound
  soundNonce: number
}

export type NudgeDirection = 'left' | 'right' | 'row' | 'table'

export type FractionLabAction =
  | { type: 'addWhole' }
  | { type: 'select'; id: string | null }
  | { type: 'split'; id: string; parts: number }
  | { type: 'place'; id: string; x: number; z: number }
  | { type: 'nudge'; id: string; direction: NudgeDirection }
  | { type: 'stack'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'reset' }
  | { type: 'example' }

export interface SplitChoice {
  parts: number
  denominator: number
  label: string
}

const ALLOWED = new Set([1, 2, 3, 4, 5, 6, 8, 10, 12])

export function isLabDenominator(value: number): boolean {
  return ALLOWED.has(value)
}

export function pieceSpan(denominator: number): number {
  return UNIT / denominator
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function overlapAmount(
  ax: number,
  aSpan: number,
  bx: number,
  bSpan: number,
): number {
  return Math.min(ax + aSpan, bx + bSpan) - Math.max(ax, bx)
}

function edgesTouch(a: LabPiece, b: LabPiece): boolean {
  if (a.z !== b.z || a.level !== b.level) return false
  return (
    a.x + pieceSpan(a.denominator) === b.x ||
    b.x + pieceSpan(b.denominator) === a.x
  )
}

function collides(
  pieces: LabPiece[],
  x: number,
  span: number,
  z: number,
  level: number,
): boolean {
  return pieces.some((piece) => {
    if (piece.z !== z || piece.level !== level) return false
    return overlapAmount(x, span, piece.x, pieceSpan(piece.denominator)) > 0
  })
}

function slideToFree(
  pieces: LabPiece[],
  x: number,
  span: number,
  z: number,
  level: number,
): number | null {
  const maxX = TABLE_CELLS - span
  const fits = (value: number) =>
    value >= 0 && value <= maxX && !collides(pieces, value, span, z, level)
  if (fits(x)) return x
  for (let delta = 1; delta <= TABLE_CELLS; delta += 1) {
    if (fits(x + delta)) return x + delta
    if (fits(x - delta)) return x - delta
  }
  return null
}

export function barLabel(chain: LabPiece[]): string {
  const denom = chain[0]?.denominator ?? 1
  if (chain.every((piece) => piece.denominator === denom)) {
    if (denom === 1)
      return chain.length === 1 ? '1 whole' : `${chain.length} wholes`
    return `${chain.length}/${denom}`
  }
  const parts: string[] = []
  let index = 0
  while (index < chain.length) {
    const current = chain[index].denominator
    let count = 1
    index += 1
    while (index < chain.length && chain[index].denominator === current) {
      count += 1
      index += 1
    }
    if (current === 1) parts.push(count === 1 ? '1 whole' : `${count} wholes`)
    else parts.push(`${count}/${current}`)
  }
  return parts.join(' + ')
}

function toBar(chain: LabPiece[]): LabBar {
  const cells = chain.reduce(
    (sum, piece) => sum + pieceSpan(piece.denominator),
    0,
  )
  return {
    pieces: chain,
    lane: chain[0].z,
    level: chain[0].level,
    x: chain[0].x,
    cells,
    label: barLabel(chain),
    value: simplify(cells, UNIT),
  }
}

export function barsFrom(pieces: LabPiece[]): LabBar[] {
  const groups = new Map<string, LabPiece[]>()
  for (const piece of pieces) {
    const key = `${piece.z}:${piece.level}`
    const list = groups.get(key)
    if (list) list.push(piece)
    else groups.set(key, [piece])
  }
  const bars: LabBar[] = []
  for (const list of groups.values()) {
    const sorted = [...list].sort(
      (a, b) => a.x - b.x || a.id.localeCompare(b.id),
    )
    let chain: LabPiece[] = []
    let cursor = 0
    const flush = () => {
      if (chain.length === 0) return
      bars.push(toBar(chain))
      chain = []
    }
    for (const piece of sorted) {
      if (chain.length === 0) {
        chain = [piece]
        cursor = piece.x + pieceSpan(piece.denominator)
        continue
      }
      if (piece.x === cursor) {
        chain.push(piece)
        cursor += pieceSpan(piece.denominator)
      } else {
        flush()
        chain = [piece]
        cursor = piece.x + pieceSpan(piece.denominator)
      }
    }
    flush()
  }
  return bars
}

function formatFraction(value: Fraction): string {
  if (value.denominator === 1) {
    return value.numerator === 1 ? '1 whole' : `${value.numerator} wholes`
  }
  return `${value.numerator}/${value.denominator}`
}

function difference(larger: Fraction, smaller: Fraction): Fraction {
  const numerator =
    larger.numerator * smaller.denominator -
    smaller.numerator * larger.denominator
  const denominator = larger.denominator * smaller.denominator
  return simplify(Math.abs(numerator), Math.abs(denominator))
}

function describePair(lower: LabBar, upper: LabBar): LabComparison {
  const aligned = lower.x === upper.x
  const relation = compareFractions(upper.value, lower.value)
  const matched = aligned && relation === 0
  let message: string
  let gap: LabGap | null = null
  if (!aligned) {
    message = `The top is ${upper.label} and the bottom is ${lower.label}. Line up the left sides to compare them.`
  } else if (matched) {
    message = `${upper.label} equals ${lower.label}. They are the same amount.`
  } else if (relation > 0) {
    message = `${upper.label} is bigger than ${lower.label} by ${formatFraction(difference(upper.value, lower.value))}.`
    const extra = upper.cells - lower.cells
    if (extra > 0) {
      gap = {
        x: lower.x + lower.cells,
        cells: extra,
        level: upper.level,
        lane: upper.lane,
        kind: 'more',
      }
    }
  } else {
    message = `${upper.label} is smaller than ${lower.label} by ${formatFraction(difference(lower.value, upper.value))}.`
    const missing = lower.cells - upper.cells
    if (missing > 0) {
      gap = {
        x: upper.x + upper.cells,
        cells: missing,
        level: upper.level,
        lane: upper.lane,
        kind: 'less',
      }
    }
  }
  return { lower, upper, relation, aligned, matched, message, gap }
}

export function comparisonsFrom(pieces: LabPiece[]): LabComparison[] {
  const bars = barsFrom(pieces)
  const results: LabComparison[] = []
  for (const lower of bars) {
    for (const upper of bars) {
      if (upper.lane !== lower.lane) continue
      if (upper.level !== lower.level + 1) continue
      const overlap = overlapAmount(lower.x, lower.cells, upper.x, upper.cells)
      if (overlap <= 0) continue
      results.push(describePair(lower, upper))
    }
  }
  return results
}

export function focusComparison(
  pieces: LabPiece[],
  focusId: string | null,
): LabComparison | null {
  const all = comparisonsFrom(pieces)
  if (all.length === 0) return null
  if (focusId) {
    const onTop = all.find((item) =>
      item.upper.pieces.some((piece) => piece.id === focusId),
    )
    if (onTop) return onTop
    const below = all.find((item) =>
      item.lower.pieces.some((piece) => piece.id === focusId),
    )
    if (below) return below
  }
  return all.find((item) => item.matched) ?? all[0]
}

export function matchedPieceIds(pieces: LabPiece[]): Set<string> {
  const ids = new Set<string>()
  for (const comparison of comparisonsFrom(pieces)) {
    if (!comparison.matched) continue
    for (const piece of comparison.lower.pieces) ids.add(piece.id)
    for (const piece of comparison.upper.pieces) ids.add(piece.id)
  }
  return ids
}

function toneFrom(comparison: LabComparison | null): LabTone {
  if (!comparison || !comparison.aligned) return 'info'
  if (comparison.relation === 0) return 'equal'
  return comparison.relation > 0 ? 'more' : 'less'
}

function present(
  pieces: LabPiece[],
  focusId: string | null,
  fallback: string,
): { announcement: string; tone: LabTone } {
  const comparison = focusComparison(pieces, focusId)
  if (!comparison) return { announcement: fallback, tone: 'info' }
  return { announcement: comparison.message, tone: toneFrom(comparison) }
}

function supportChain(
  piece: LabPiece,
  pieces: LabPiece[],
  seen: Set<string>,
): boolean {
  if (seen.has(piece.id)) return false
  seen.add(piece.id)
  if (piece.level <= 0) return true
  const span = pieceSpan(piece.denominator)
  const below = pieces.some(
    (other) =>
      other.z === piece.z &&
      other.level === piece.level - 1 &&
      overlapAmount(piece.x, span, other.x, pieceSpan(other.denominator)) > 0,
  )
  if (below) return true
  for (const other of pieces) {
    if (
      other.id === piece.id ||
      other.z !== piece.z ||
      other.level !== piece.level
    )
      continue
    if (!edgesTouch(piece, other)) continue
    if (supportChain(other, pieces, seen)) return true
  }
  return false
}

function isSupported(piece: LabPiece, pieces: LabPiece[]): boolean {
  if (piece.level <= 0) return true
  const span = pieceSpan(piece.denominator)
  const below = pieces.some(
    (other) =>
      other.id !== piece.id &&
      other.z === piece.z &&
      other.level === piece.level - 1 &&
      overlapAmount(piece.x, span, other.x, pieceSpan(other.denominator)) > 0,
  )
  if (below) return true
  for (const other of pieces) {
    if (
      other.id === piece.id ||
      other.z !== piece.z ||
      other.level !== piece.level
    )
      continue
    if (!edgesTouch(piece, other)) continue
    if (supportChain(other, pieces, new Set([piece.id]))) return true
  }
  return false
}

export function groundPieces(pieces: LabPiece[]): LabPiece[] {
  let current = pieces.map((piece) => ({ ...piece }))
  for (let pass = 0; pass < MAX_LEVEL + 2; pass += 1) {
    let changed = false
    current = current.map((piece) => {
      if (isSupported(piece, current)) return piece
      changed = true
      return { ...piece, level: Math.max(0, piece.level - 1) }
    })
    if (!changed) break
  }
  const ordered = [...current].sort(
    (a, b) => a.level - b.level || a.z - b.z || a.x - b.x,
  )
  const placed: LabPiece[] = []
  for (const piece of ordered) {
    const span = pieceSpan(piece.denominator)
    if (!collides(placed, piece.x, span, piece.z, piece.level)) {
      placed.push(piece)
      continue
    }
    const free = slideToFree(placed, piece.x, span, piece.z, piece.level)
    placed.push(free === null ? piece : { ...piece, x: free })
  }
  return placed
}

function barContaining(pieces: LabPiece[], piece: LabPiece): LabBar {
  const found = barsFrom(pieces).find((bar) =>
    bar.pieces.some((item) => item.id === piece.id),
  )
  if (found) return found
  return toBar([piece])
}

function packX(
  onLane: LabPiece[],
  bar: LabBar,
  level: number,
  span: number,
): number {
  const related = onLane.filter((piece) => {
    if (piece.level !== level) return false
    return piece.x >= bar.x - SNAP_CELLS && piece.x < bar.x + bar.cells + span
  })
  if (related.length === 0) return bar.x
  return Math.max(
    ...related.map((piece) => piece.x + pieceSpan(piece.denominator)),
  )
}

function bestOverlap(
  onLane: LabPiece[],
  x: number,
  span: number,
): { amount: number; piece: LabPiece } | null {
  let best: { amount: number; piece: LabPiece } | null = null
  for (const other of onLane) {
    const amount = overlapAmount(x, span, other.x, pieceSpan(other.denominator))
    if (amount > 0 && (best === null || amount > best.amount))
      best = { amount, piece: other }
  }
  return best
}

function nearestEdge(
  onLane: LabPiece[],
  x: number,
  span: number,
): { x: number; level: number; dist: number } | null {
  let best: { x: number; level: number; dist: number } | null = null
  for (const other of onLane) {
    const edges = [other.x - span, other.x + pieceSpan(other.denominator)]
    for (const edge of edges) {
      const dist = Math.abs(edge - x)
      if (dist <= SNAP_CELLS && (best === null || dist < best.dist)) {
        best = { x: edge, level: other.level, dist }
      }
    }
  }
  return best
}

function desiredDrop(
  pieces: LabPiece[],
  moving: LabPiece,
  rawX: number,
  rawZ: number,
): { x: number; z: number; level: number } {
  const others = pieces.filter((piece) => piece.id !== moving.id)
  const span = pieceSpan(moving.denominator)
  const z = clamp(Math.round(rawZ), 0, LANES - 1)
  const x = Math.round(rawX)
  const onLane = others.filter((piece) => piece.z === z)
  const overlap = bestOverlap(onLane, x, span)
  if (overlap && overlap.amount >= span * 0.5) {
    const bar = barContaining(onLane, overlap.piece)
    const level = bar.level === 0 ? 1 : bar.level
    if (level <= MAX_LEVEL) {
      return { x: packX(onLane, bar, level, span), z, level }
    }
  }
  const snap = nearestEdge(onLane, x, span)
  if (snap) return { x: snap.x, z, level: snap.level }
  return { x: clamp(x, 0, Math.max(0, TABLE_CELLS - span)), z, level: 0 }
}

function sameSpot(a: LabPiece, b: LabPiece): boolean {
  return a.x === b.x && a.z === b.z && a.level === b.level
}

function sameLayout(a: LabPiece[], b: LabPiece[]): boolean {
  if (a.length !== b.length) return false
  const byId = new Map(a.map((piece) => [piece.id, piece]))
  return b.every((piece) => {
    const prev = byId.get(piece.id)
    return prev !== undefined && sameSpot(prev, piece)
  })
}

function trySettle(
  pieces: LabPiece[],
  id: string,
  x: number,
  z: number,
  level: number,
): LabPiece[] | null {
  const moving = pieces.find((piece) => piece.id === id)
  if (!moving) return null
  const span = pieceSpan(moving.denominator)
  if (
    x < 0 ||
    z < 0 ||
    z >= LANES ||
    level < 0 ||
    level > MAX_LEVEL ||
    x + span > TABLE_CELLS
  ) {
    return null
  }
  const others = pieces.filter((piece) => piece.id !== id)
  let nextX = x
  if (collides(others, x, span, z, level)) {
    const free = slideToFree(others, x, span, z, level)
    if (free === null) return null
    nextX = free
  }
  const grounded = groundPieces(
    pieces.map((piece) =>
      piece.id === id ? { ...moving, x: nextX, z, level } : piece,
    ),
  )
  const settled = grounded.find((piece) => piece.id === id)
  if (!settled) return null
  const rest = grounded.filter((piece) => piece.id !== id)
  if (
    collides(
      rest,
      settled.x,
      pieceSpan(settled.denominator),
      settled.z,
      settled.level,
    )
  ) {
    return null
  }
  return grounded
}

/** Where a dragged block would land. Null when the spot cannot hold it. */
export function settleDrag(
  pieces: LabPiece[],
  id: string,
  rawX: number,
  rawZ: number,
): LabPiece[] | null {
  const moving = pieces.find((piece) => piece.id === id)
  if (!moving || !Number.isFinite(rawX) || !Number.isFinite(rawZ)) return null
  const desired = desiredDrop(pieces, moving, rawX, rawZ)
  return trySettle(pieces, id, desired.x, desired.z, desired.level)
}

export function dragPreview(
  pieces: LabPiece[],
  id: string,
  rawX: number,
  rawZ: number,
): LabPiece[] {
  const settled = settleDrag(pieces, id, rawX, rawZ)
  if (settled) return settled
  const moving = pieces.find((piece) => piece.id === id)
  if (!moving) return pieces
  const span = pieceSpan(moving.denominator)
  const z = clamp(Math.round(rawZ), 0, LANES - 1)
  const x = clamp(Math.round(rawX), 0, Math.max(0, TABLE_CELLS - span))
  return pieces.map((piece) =>
    piece.id === id ? { ...piece, x, z, level: piece.level } : piece,
  )
}

function touchesNeighbor(piece: LabPiece, pieces: LabPiece[]): boolean {
  const span = pieceSpan(piece.denominator)
  return pieces.some((other) => {
    if (other.id === piece.id || other.z !== piece.z) return false
    if (other.level === piece.level && edgesTouch(piece, other)) return true
    if (Math.abs(other.level - piece.level) !== 1) return false
    return (
      overlapAmount(piece.x, span, other.x, pieceSpan(other.denominator)) > 0
    )
  })
}

function moveSound(
  before: LabPiece[],
  after: LabPiece[],
  id: string,
): LabSound {
  const was = focusComparison(before, id)?.matched ?? false
  const now = focusComparison(after, id)?.matched ?? false
  if (!was && now) return 'success'
  const placed = after.find((piece) => piece.id === id)
  if (placed && touchesNeighbor(placed, after)) return 'snap'
  return 'none'
}

function pieceName(piece: LabPiece): string {
  return denomStyle(piece.denominator).name
}

function findWholeSpot(pieces: LabPiece[]): { x: number; z: number } | null {
  const span = pieceSpan(1)
  const preferred = [
    { x: 10, z: 1 },
    { x: 170, z: 0 },
    { x: 10, z: 2 },
    { x: 170, z: 2 },
    { x: 10, z: 0 },
    { x: 170, z: 1 },
  ]
  for (const spot of preferred) {
    if (
      spot.x + span <= TABLE_CELLS &&
      !collides(pieces, spot.x, span, spot.z, 0)
    )
      return spot
  }
  for (let z = 0; z < LANES; z += 1) {
    for (let x = 0; x <= TABLE_CELLS - span; x += 30) {
      if (!collides(pieces, x, span, z, 0)) return { x, z }
    }
  }
  return null
}

function isTouchingBar(piece: LabPiece, bar: LabBar): boolean {
  if (piece.z !== bar.lane || piece.level !== bar.level) return false
  const span = pieceSpan(piece.denominator)
  return piece.x + span === bar.x || bar.x + bar.cells === piece.x
}

function pickStackTarget(others: LabPiece[], piece: LabPiece): LabBar | null {
  const bars = barsFrom(others).filter((bar) => bar.level < MAX_LEVEL)
  const bases = bars.filter((bar) => bar.level === 0)
  const pool = bases.length > 0 ? bases : bars
  if (pool.length === 0) return null
  const span = pieceSpan(piece.denominator)
  const center = piece.x + span / 2
  const score = (bar: LabBar) => {
    const dx = bar.x + bar.cells / 2 - center
    const dz = (bar.lane - piece.z) * (UNIT / 2)
    const penalty = isTouchingBar(piece, bar) ? UNIT * UNIT : 0
    return dx * dx + dz * dz + penalty
  }
  return pool.reduce((best, bar) => (score(bar) < score(best) ? bar : best))
}

function nudgeStep(denominator: number): number {
  if (denominator === 1) return UNIT / 4
  return pieceSpan(denominator)
}

function twoWholes(): LabPiece[] {
  return [
    { id: 'b1', denominator: 1, x: 24, z: 1, level: 0 },
    { id: 'b2', denominator: 1, x: 156, z: 0, level: 0 },
  ]
}

export const fractionLabInitialState: FractionLabState = {
  pieces: twoWholes(),
  selectedId: null,
  nextId: 3,
  announcement: OPENING,
  tone: 'info',
  sound: 'none',
  soundNonce: 0,
}

function withMove(
  state: FractionLabState,
  next: LabPiece[] | null,
  id: string,
  failure: string,
): FractionLabState {
  const moving = state.pieces.find((piece) => piece.id === id)
  if (!moving) return state
  if (!next) {
    return {
      ...state,
      selectedId: id,
      announcement: failure,
      tone: 'info',
      sound: 'none',
    }
  }
  if (sameLayout(next, state.pieces)) return { ...state, selectedId: id }
  const sound = moveSound(state.pieces, next, id)
  const fallback = `Moved a ${pieceName(moving)}.`
  const readout = present(next, id, fallback)
  return {
    ...state,
    pieces: next,
    selectedId: id,
    announcement: readout.announcement,
    tone: readout.tone,
    sound,
    soundNonce: sound === 'none' ? state.soundNonce : state.soundNonce + 1,
  }
}

export function splitChoices(denominator: number): SplitChoice[] {
  const choices: SplitChoice[] = []
  for (const parts of [2, 3, 4, 5, 6, 8, 10, 12]) {
    const next = denominator * parts
    if (!isLabDenominator(next)) continue
    if (pieceSpan(denominator) % parts !== 0) continue
    const style = denomStyle(next)
    choices.push({
      parts,
      denominator: next,
      label: `${parts} ${style.plural}`,
    })
  }
  return choices
}

export function pieceLabels(pieces: LabPiece[]): Map<string, string> {
  const counts = new Map<number, number>()
  const labels = new Map<string, string>()
  const ordered = [...pieces].sort(
    (a, b) =>
      b.z - a.z || a.x - b.x || a.level - b.level || a.id.localeCompare(b.id),
  )
  for (const piece of ordered) {
    const n = (counts.get(piece.denominator) ?? 0) + 1
    counts.set(piece.denominator, n)
    const style = denomStyle(piece.denominator)
    const name = style.name.charAt(0).toUpperCase() + style.name.slice(1)
    labels.set(
      piece.id,
      piece.denominator === 1 ? `Whole bar ${n}` : `${name} ${n}`,
    )
  }
  return labels
}

export function pieceFact(piece: LabPiece): string {
  if (piece.denominator === 1) return 'This block is one whole bar.'
  return `This block is 1/${piece.denominator} of a whole.`
}

function soundFields(
  state: FractionLabState,
  sound: LabSound,
): Pick<FractionLabState, 'sound' | 'soundNonce'> {
  if (sound === 'none') return { sound: 'none', soundNonce: state.soundNonce }
  return { sound, soundNonce: state.soundNonce + 1 }
}

export function fractionLabReducer(
  state: FractionLabState,
  action: FractionLabAction,
): FractionLabState {
  switch (action.type) {
    case 'select': {
      if (action.id === null) return { ...state, selectedId: null }
      const piece = state.pieces.find((item) => item.id === action.id)
      if (!piece) return state
      const labels = pieceLabels(state.pieces)
      const readout = present(
        state.pieces,
        piece.id,
        `${labels.get(piece.id) ?? 'Block'}. ${pieceFact(piece)}`,
      )
      return {
        ...state,
        selectedId: piece.id,
        announcement: readout.announcement,
        tone: readout.tone,
        sound: 'none',
      }
    }
    case 'split': {
      const piece = state.pieces.find((item) => item.id === action.id)
      if (!piece) return state
      const choice = splitChoices(piece.denominator).find(
        (item) => item.parts === action.parts,
      )
      if (!choice) return state
      if (state.pieces.length - 1 + choice.parts > MAX_PIECES) {
        return {
          ...state,
          announcement:
            'The table is full. Put a block away before splitting this one.',
          tone: 'info',
          sound: 'none',
        }
      }
      const span = pieceSpan(choice.denominator)
      const created: LabPiece[] = []
      let nextId = state.nextId
      for (let index = 0; index < choice.parts; index += 1) {
        created.push({
          id: `b${nextId}`,
          denominator: choice.denominator,
          x: piece.x + index * span,
          z: piece.z,
          level: piece.level,
        })
        nextId += 1
      }
      const pieces = groundPieces(
        state.pieces.flatMap((item) =>
          item.id === piece.id ? created : [item],
        ),
      )
      const focus = created[0]?.id ?? null
      const readout = present(pieces, focus, `Split into ${choice.label}.`)
      return {
        ...state,
        pieces,
        nextId,
        selectedId: focus,
        announcement: readout.announcement,
        tone: readout.tone,
        ...soundFields(state, 'split'),
      }
    }
    case 'place': {
      const next = settleDrag(state.pieces, action.id, action.x, action.z)
      return withMove(state, next, action.id, 'That spot is full.')
    }
    case 'nudge': {
      const piece = state.pieces.find((item) => item.id === action.id)
      if (!piece) return state
      if (action.direction === 'table') {
        if (piece.level === 0) {
          return {
            ...state,
            selectedId: piece.id,
            announcement: 'This block is already on the table.',
            tone: 'info',
            sound: 'none',
          }
        }
        const others = state.pieces.filter((item) => item.id !== piece.id)
        const span = pieceSpan(piece.denominator)
        const free = slideToFree(others, piece.x, span, piece.z, 0)
        const spot =
          free === null
            ? null
            : trySettle(state.pieces, piece.id, free, piece.z, 0)
        return withMove(state, spot, piece.id, 'That spot is full.')
      }
      if (action.direction === 'row') {
        const nextZ = (piece.z + 1) % LANES
        const landed = trySettle(state.pieces, piece.id, piece.x, nextZ, 0)
        return withMove(state, landed, piece.id, 'That row is full.')
      }
      const step = nudgeStep(piece.denominator)
      const nextX = piece.x + (action.direction === 'left' ? -step : step)
      if (nextX < 0 || nextX + pieceSpan(piece.denominator) > TABLE_CELLS) {
        return {
          ...state,
          selectedId: piece.id,
          announcement: 'The block is at the edge of the table.',
          tone: 'info',
          sound: 'none',
        }
      }
      const landed = trySettle(
        state.pieces,
        piece.id,
        nextX,
        piece.z,
        piece.level,
      )
      return withMove(state, landed, piece.id, 'That spot is full.')
    }
    case 'stack': {
      const piece = state.pieces.find((item) => item.id === action.id)
      if (!piece) return state
      const others = state.pieces.filter((item) => item.id !== piece.id)
      if (others.length === 0) {
        return {
          ...state,
          selectedId: piece.id,
          announcement: 'Add another bar, then stack this one on it.',
          tone: 'info',
          sound: 'none',
        }
      }
      const target = pickStackTarget(others, piece)
      if (!target) {
        return {
          ...state,
          selectedId: piece.id,
          announcement: 'Move this block next to another bar, then stack it.',
          tone: 'info',
          sound: 'none',
        }
      }
      const level = Math.min(target.level + 1, MAX_LEVEL)
      const x = packX(others, target, level, pieceSpan(piece.denominator))
      const landed = trySettle(state.pieces, piece.id, x, target.lane, level)
      return withMove(state, landed, piece.id, 'That spot is full.')
    }
    case 'addWhole': {
      if (state.pieces.length >= MAX_PIECES) {
        return {
          ...state,
          announcement:
            'The table is full. Put a block away before adding another.',
          tone: 'info',
          sound: 'none',
        }
      }
      const spot = findWholeSpot(state.pieces)
      if (!spot) {
        return {
          ...state,
          announcement:
            'The table is full. Put a block away before adding another.',
          tone: 'info',
          sound: 'none',
        }
      }
      const piece: LabPiece = {
        id: `b${state.nextId}`,
        denominator: 1,
        x: spot.x,
        z: spot.z,
        level: 0,
      }
      const pieces = groundPieces([...state.pieces, piece])
      const readout = present(pieces, piece.id, 'Added a whole bar.')
      return {
        ...state,
        pieces,
        nextId: state.nextId + 1,
        selectedId: piece.id,
        announcement: readout.announcement,
        tone: readout.tone,
        ...soundFields(state, 'pop'),
      }
    }
    case 'remove': {
      if (!state.pieces.some((piece) => piece.id === action.id)) return state
      const pieces = groundPieces(
        state.pieces.filter((piece) => piece.id !== action.id),
      )
      const readout = present(
        pieces,
        null,
        pieces.length === 0
          ? 'The table is empty. Add a whole bar to begin.'
          : 'Put the block away.',
      )
      return {
        ...state,
        pieces,
        selectedId: null,
        announcement: readout.announcement,
        tone: readout.tone,
        sound: 'none',
      }
    }
    case 'reset':
      return {
        ...fractionLabInitialState,
        pieces: twoWholes(),
        soundNonce: state.soundNonce,
      }
    case 'example': {
      const x = TABLE_ORIGIN - pieceSpan(2) / 2
      const pieces: LabPiece[] = [
        { id: 'b1', denominator: 2, x, z: 1, level: 0 },
        { id: 'b2', denominator: 4, x, z: 1, level: 1 },
        { id: 'b3', denominator: 4, x: x + pieceSpan(4), z: 1, level: 1 },
      ]
      const readout = present(
        pieces,
        'b2',
        '2/4 equals 1/2. They are the same amount.',
      )
      return {
        ...state,
        pieces,
        selectedId: null,
        nextId: 4,
        announcement: readout.announcement,
        tone: readout.tone,
        ...soundFields(state, 'success'),
      }
    }
    default: {
      const unreachable: never = action
      return unreachable
    }
  }
}
