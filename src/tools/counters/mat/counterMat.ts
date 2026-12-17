import type { StageSound } from '../../../stage/sounds'
import {
  MAX_COUNTERS,
  counterEquation,
  type CounterColor,
  type CountersState,
} from '../counters'
import { storyBeat, storyDone } from './subtractStory'

export const CHIP_RADIUS = 0.46
export const PAIR_REACH = 0.9
export const PILE_REACH = 0.5
export const MAX_PILE = 5
export const MAT_LIMIT_X = 3.15
export const MAT_LIMIT_Z = 2.05
export const NUDGE_STEP = 1

const COLS = 5
const SPACING_X = 1.12
const SPACING_Z = 1

export const chipPalette = {
  positive: { fill: '#facc15', ink: '#18181b', rim: '#a16207' },
  negative: { fill: '#dc2626', ink: '#ffffff', rim: '#7f1d1d' },
} as const

export interface Chip {
  id: number
  color: CounterColor
  x: number
  z: number
  pairId: number | null
}

export interface CounterMatState {
  chips: Chip[]
  nextId: number
  selectedId: number | null
  /** Step of Show 2 − 3. Null in free play. */
  lesson: { step: number } | null
  announcement: string
  sound: StageSound
  soundNonce: number
}

export type MatNudge = 'left' | 'right' | 'up' | 'down'

export type CounterMatAction =
  | { type: 'add'; color: CounterColor }
  | { type: 'addPair' }
  | { type: 'select'; id: number | null }
  | { type: 'place'; id: number; x: number; z: number }
  | { type: 'nudge'; id: number; direction: MatNudge }
  | { type: 'flip'; id: number }
  | { type: 'remove'; id: number }
  | { type: 'clearPairs' }
  | { type: 'reset' }
  | { type: 'example' }
  | { type: 'next' }

export interface Placement {
  x: number
  z: number
  pairWith: number | null
  partnerX: number
  partnerZ: number
}

const OPENING =
  'The mat is empty. The value is 0. Add a yellow chip for positive, or a red chip for negative. One yellow and one red make zero.'

export const counterMatInitialState: CounterMatState = {
  chips: [],
  nextId: 1,
  selectedId: null,
  lesson: null,
  announcement: OPENING,
  sound: 'none',
  soundNonce: 0,
}

export function slotPosition(index: number): { x: number; z: number } {
  const col = index % COLS
  const row = Math.floor(index / COLS)
  return {
    x: (col - (COLS - 1) / 2) * SPACING_X,
    z: -1.35 + row * SPACING_Z,
  }
}

export function clampMat(x: number, z: number): { x: number; z: number } {
  return {
    x: Math.min(MAT_LIMIT_X, Math.max(-MAT_LIMIT_X, x)),
    z: Math.min(MAT_LIMIT_Z, Math.max(-MAT_LIMIT_Z, z)),
  }
}

/** Side-by-side seats for a zero pair. Yellow sits on the left. */
export function pairAnchors(
  x: number,
  z: number,
): {
  positive: { x: number; z: number }
  negative: { x: number; z: number }
} {
  const center = clampMat(x, z)
  let left = center.x - 0.42
  let right = center.x + 0.42
  if (left < -MAT_LIMIT_X) {
    right += -MAT_LIMIT_X - left
    left = -MAT_LIMIT_X
  } else if (right > MAT_LIMIT_X) {
    left -= right - MAT_LIMIT_X
    right = MAT_LIMIT_X
  }
  return {
    positive: { x: left, z: center.z },
    negative: { x: right, z: center.z },
  }
}

export function asCounters(chips: Chip[]): CountersState {
  return {
    pieces: chips.map((chip) => ({ id: chip.id, color: chip.color })),
    nextId: 1,
  }
}

export function matEquation(state: CounterMatState): string {
  return counterEquation(asCounters(state.chips))
}

/** The smaller equation. During Show 2 − 3 it follows the story. */
export function displayEquation(state: CounterMatState): string {
  if (!state.lesson) return matEquation(state)
  return storyBeat(state.lesson.step).equation
}

export function storyIsDone(state: CounterMatState): boolean {
  if (!state.lesson) return false
  return storyDone(state.lesson.step)
}

export function zeroPairCount(chips: Chip[]): number {
  return chips.filter(
    (chip) => chip.pairId !== null && chip.color === 'positive',
  ).length
}

/** How many same-color chips sit under this one. Paired chips stay on the mat. */
export function stackHeight(chips: Chip[], chip: Chip): number {
  if (chip.pairId !== null) return 0
  return chips.filter(
    (other) =>
      other.id < chip.id &&
      other.pairId === null &&
      other.color === chip.color &&
      Math.hypot(other.x - chip.x, other.z - chip.z) < 0.12,
  ).length
}

export function chipLabel(chip: Chip, chips: Chip[]): string {
  const same = chips.filter((item) => item.color === chip.color)
  const index = same.findIndex((item) => item.id === chip.id) + 1
  const name = chip.color === 'positive' ? 'Yellow +' : 'Red \u2212'
  const pair = chip.pairId !== null ? ', in a zero pair' : ''
  const height = stackHeight(chips, chip)
  const pile = height > 0 ? `, stacked ${height + 1} high` : ''
  return `${name} ${index}${pair}${pile}`
}

function opposite(color: CounterColor): CounterColor {
  return color === 'positive' ? 'negative' : 'positive'
}

function colorName(color: CounterColor): string {
  return color === 'positive' ? 'yellow' : 'red'
}

function withSound(
  state: CounterMatState,
  announcement: string,
  sound: StageSound,
  chips: Chip[] = state.chips,
  selectedId: number | null = state.selectedId,
  lesson: { step: number } | null = state.lesson,
): CounterMatState {
  return {
    ...state,
    chips,
    selectedId,
    lesson,
    announcement,
    sound,
    soundNonce: state.soundNonce + 1,
  }
}

const STORY_STOPPED = ' The 2 \u2212 3 story stopped.'

function nearestOpposite(
  chips: Chip[],
  chip: Chip,
  x: number,
  z: number,
): Chip | null {
  let best: Chip | null = null
  let bestDistance = PAIR_REACH
  for (const other of chips) {
    if (other.id === chip.id || other.color === chip.color) continue
    if (other.pairId !== null) continue
    const distance = Math.hypot(other.x - x, other.z - z)
    if (distance <= bestDistance) {
      best = other
      bestDistance = distance
    }
  }
  return best
}

function stackAnchor(
  chips: Chip[],
  chip: Chip,
  x: number,
  z: number,
): { x: number; z: number } | null {
  let nearest: Chip | null = null
  let best = PILE_REACH
  for (const other of chips) {
    if (other.id === chip.id || other.color !== chip.color) continue
    if (other.pairId !== null) continue
    const distance = Math.hypot(other.x - x, other.z - z)
    if (distance <= best) {
      nearest = other
      best = distance
    }
  }
  if (!nearest) return null
  const anchor = nearest
  const height = chips.filter(
    (other) =>
      other.id !== chip.id &&
      other.pairId === null &&
      other.color === chip.color &&
      Math.hypot(other.x - anchor.x, other.z - anchor.z) < 0.12,
  ).length
  if (height >= MAX_PILE) return null
  return { x: anchor.x, z: anchor.z }
}

export function planPlacement(
  chips: Chip[],
  id: number,
  x: number,
  z: number,
): Placement {
  const released = chips.map((chip) =>
    chip.id === id || chip.pairId === id ? { ...chip, pairId: null } : chip,
  )
  const chip = released.find((item) => item.id === id)
  const spot = clampMat(x, z)
  if (!chip) {
    return {
      x: spot.x,
      z: spot.z,
      pairWith: null,
      partnerX: spot.x,
      partnerZ: spot.z,
    }
  }
  const partner = nearestOpposite(released, chip, spot.x, spot.z)
  if (partner) {
    const anchors = pairAnchors(
      (spot.x + partner.x) / 2,
      (spot.z + partner.z) / 2,
    )
    const mine = chip.color === 'positive' ? anchors.positive : anchors.negative
    const theirs =
      chip.color === 'positive' ? anchors.negative : anchors.positive
    return {
      x: mine.x,
      z: mine.z,
      pairWith: partner.id,
      partnerX: theirs.x,
      partnerZ: theirs.z,
    }
  }
  const stacked = stackAnchor(released, chip, spot.x, spot.z)
  if (stacked) {
    return {
      x: stacked.x,
      z: stacked.z,
      pairWith: null,
      partnerX: stacked.x,
      partnerZ: stacked.z,
    }
  }
  return {
    x: spot.x,
    z: spot.z,
    pairWith: null,
    partnerX: spot.x,
    partnerZ: spot.z,
  }
}

function applyPlacement(
  chips: Chip[],
  id: number,
  x: number,
  z: number,
): Chip[] {
  const plan = planPlacement(chips, id, x, z)
  return chips.map((chip) => {
    if (chip.id === id) {
      return { ...chip, x: plan.x, z: plan.z, pairId: plan.pairWith }
    }
    if (plan.pairWith !== null && chip.id === plan.pairWith) {
      return {
        ...chip,
        x: plan.partnerX,
        z: plan.partnerZ,
        pairId: id,
      }
    }
    if (chip.pairId === id) return { ...chip, pairId: null }
    return chip
  })
}

function spotTaken(chips: Chip[], x: number, z: number): boolean {
  return chips.some((chip) => Math.hypot(chip.x - x, chip.z - z) <= PAIR_REACH)
}

function firstFreeSlot(chips: Chip[]): { x: number; z: number } | null {
  for (let index = 0; index < MAX_COUNTERS; index += 1) {
    const spot = slotPosition(index)
    if (!spotTaken(chips, spot.x, spot.z)) return spot
  }
  return null
}

const PAIR_SPOTS = [
  { x: -1.8, z: 1.55 },
  { x: 0, z: 1.55 },
  { x: 1.8, z: 1.55 },
  { x: -1.8, z: 0.2 },
  { x: 0, z: 0.2 },
  { x: 1.8, z: 0.2 },
]

function firstPairSpot(chips: Chip[]): { x: number; z: number } {
  for (const spot of PAIR_SPOTS) {
    const anchors = pairAnchors(spot.x, spot.z)
    if (
      !spotTaken(chips, anchors.positive.x, anchors.positive.z) &&
      !spotTaken(chips, anchors.negative.x, anchors.negative.z)
    ) {
      return spot
    }
  }
  return { x: 0, z: 0 }
}

function place(
  state: CounterMatState,
  id: number,
  x: number,
  z: number,
  soundIfAlone: StageSound,
  aloneText: string,
): CounterMatState {
  const chip = state.chips.find((item) => item.id === id)
  if (!chip) return state
  const chips = applyPlacement(state.chips, id, x, z)
  const moved = chips.find((item) => item.id === id)
  const paired = moved?.pairId !== null
  const stopped = state.lesson ? STORY_STOPPED : ''
  return withSound(
    state,
    (paired ? 'A yellow chip and a red chip made a zero pair.' : aloneText) +
      stopped,
    paired ? 'pair' : soundIfAlone,
    chips,
    id,
    null,
  )
}

function addChip(state: CounterMatState, color: CounterColor): CounterMatState {
  if (state.chips.length >= MAX_COUNTERS) {
    return withSound(state, `The mat is full at ${MAX_COUNTERS} chips.`, 'none')
  }
  const id = state.nextId
  const spot = firstFreeSlot(state.chips) ?? { x: 0, z: 0 }
  const chips = applyPlacement(
    [...state.chips, { id, color, x: spot.x, z: spot.z, pairId: null }],
    id,
    spot.x,
    spot.z,
  )
  const landed = chips.find((chip) => chip.id === id)
  const paired = landed?.pairId !== null
  const stopped = state.lesson ? STORY_STOPPED : ''
  return withSound(
    { ...state, nextId: id + 1 },
    (paired
      ? `Added a ${colorName(color)} chip, and it made a zero pair.`
      : `Added a ${colorName(color)} chip.`) + stopped,
    paired ? 'pair' : 'pop',
    chips,
    id,
    null,
  )
}

function addPair(state: CounterMatState): CounterMatState {
  if (state.chips.length + 2 > MAX_COUNTERS) {
    return withSound(
      state,
      'A zero pair needs two free spots. Take a chip away first.',
      'none',
    )
  }
  const spot = firstPairSpot(state.chips)
  const anchors = pairAnchors(spot.x, spot.z)
  const yellowId = state.nextId
  const redId = state.nextId + 1
  const chips = [
    ...state.chips,
    {
      id: yellowId,
      color: 'positive' as const,
      x: anchors.positive.x,
      z: anchors.positive.z,
      pairId: redId,
    },
    {
      id: redId,
      color: 'negative' as const,
      x: anchors.negative.x,
      z: anchors.negative.z,
      pairId: yellowId,
    },
  ]
  const stopped = state.lesson ? STORY_STOPPED : ''
  return withSound(
    { ...state, nextId: redId + 1 },
    `Added a zero pair.${stopped}`,
    'pair',
    chips,
    yellowId,
    null,
  )
}

function storyChips(step: number, nextId: number): Chip[] {
  if (step <= 1) {
    return [0, 1].map((index) => ({
      id: nextId + index,
      color: 'positive' as const,
      ...slotPosition(index),
      pairId: null,
    }))
  }
  if (step === 2) {
    const anchors = pairAnchors(0, 1.2)
    const pairYellow = nextId + 2
    const pairRed = nextId + 3
    return [
      {
        id: nextId,
        color: 'positive',
        ...slotPosition(0),
        pairId: null,
      },
      {
        id: nextId + 1,
        color: 'positive',
        ...slotPosition(1),
        pairId: null,
      },
      {
        id: pairYellow,
        color: 'positive',
        x: anchors.positive.x,
        z: anchors.positive.z,
        pairId: pairRed,
      },
      {
        id: pairRed,
        color: 'negative',
        x: anchors.negative.x,
        z: anchors.negative.z,
        pairId: pairYellow,
      },
    ]
  }
  return [
    {
      id: nextId,
      color: 'negative',
      x: 0,
      z: 0,
      pairId: null,
    },
  ]
}

export function counterMatReducer(
  state: CounterMatState,
  action: CounterMatAction,
): CounterMatState {
  switch (action.type) {
    case 'add':
      return addChip(state, action.color)
    case 'addPair':
      return addPair(state)
    case 'select': {
      if (action.id === state.selectedId) return state
      if (
        action.id !== null &&
        !state.chips.some((chip) => chip.id === action.id)
      ) {
        return state
      }
      return { ...state, selectedId: action.id }
    }
    case 'place':
      return place(
        state,
        action.id,
        action.x,
        action.z,
        'snap',
        'Moved a chip.',
      )
    case 'nudge': {
      const chip = state.chips.find((item) => item.id === action.id)
      if (!chip) return state
      const step = NUDGE_STEP
      const x =
        chip.x +
        (action.direction === 'left'
          ? -step
          : action.direction === 'right'
            ? step
            : 0)
      const z =
        chip.z +
        (action.direction === 'up'
          ? -step
          : action.direction === 'down'
            ? step
            : 0)
      return place(state, action.id, x, z, 'snap', 'Moved a chip.')
    }
    case 'flip': {
      const chip = state.chips.find((item) => item.id === action.id)
      if (!chip) return state
      const flipped = state.chips.map((item) =>
        item.id === action.id
          ? { ...item, color: opposite(item.color), pairId: null }
          : item.pairId === action.id
            ? { ...item, pairId: null }
            : item,
      )
      const next = place(
        { ...state, lesson: null, chips: flipped },
        action.id,
        chip.x,
        chip.z,
        'flip',
        `Flipped it to a ${colorName(opposite(chip.color))} chip.`,
      )
      if (!state.lesson) return next
      return { ...next, announcement: `${next.announcement}${STORY_STOPPED}` }
    }
    case 'remove': {
      const chip = state.chips.find((item) => item.id === action.id)
      if (!chip) return state
      const chips = state.chips
        .filter((item) => item.id !== action.id)
        .map((item) =>
          item.pairId === action.id ? { ...item, pairId: null } : item,
        )
      const selectedId =
        state.selectedId === action.id ? null : state.selectedId
      const stopped = state.lesson ? STORY_STOPPED : ''
      return withSound(
        state,
        `Took a chip away.${stopped}`,
        'pop',
        chips,
        selectedId,
        null,
      )
    }
    case 'clearPairs': {
      const pairs = zeroPairCount(state.chips)
      if (pairs === 0) {
        const announcement = 'There are no zero pairs to clear.'
        if (state.announcement === announcement) return state
        return withSound(state, announcement, 'none')
      }
      const chips = state.chips.filter((chip) => chip.pairId === null)
      const selectedGone =
        state.selectedId !== null &&
        !chips.some((chip) => chip.id === state.selectedId)
      const label = pairs === 1 ? '1 zero pair' : `${pairs} zero pairs`
      const stopped = state.lesson ? STORY_STOPPED : ''
      return withSound(
        state,
        `Cleared ${label}.${stopped}`,
        'clear',
        chips,
        selectedGone ? null : state.selectedId,
        null,
      )
    }
    case 'reset': {
      if (state.chips.length === 0 && state.announcement === OPENING)
        return state
      return {
        ...counterMatInitialState,
        nextId: state.nextId,
        announcement: 'The mat is clear. The value is 0.',
        sound: 'clear',
        soundNonce: state.soundNonce + 1,
      }
    }
    case 'example': {
      const chips = storyChips(0, state.nextId)
      const beat = storyBeat(0)
      return withSound(
        { ...state, nextId: state.nextId + chips.length },
        beat.sentence,
        beat.sound,
        chips,
        null,
        { step: 0 },
      )
    }
    case 'next': {
      if (!state.lesson || storyDone(state.lesson.step)) return state
      const step = state.lesson.step + 1
      const chips = storyChips(step, state.nextId)
      const beat = storyBeat(step)
      return withSound(
        { ...state, nextId: state.nextId + chips.length },
        beat.sentence,
        beat.sound,
        chips,
        null,
        { step },
      )
    }
    default:
      return state
  }
}
