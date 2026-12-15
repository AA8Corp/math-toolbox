import type { ToolModule } from '../types'
import { CounterMat } from './counters/mat/CounterMat'
import {
  countersInitialState,
  countersReducer,
  describeCounters,
  type CountersState,
} from './counters/counters'
import { FractionLab } from './fractionBars/lab/FractionLab'
import {
  describeFractionBars,
  fractionBarsInitialState,
  fractionBarsReducer,
  type FractionBarsState,
} from './fractionBars/fractionBars'
import { NumberLineLab } from './numberline/lab/NumberLineLab'
import {
  describeNumberLine,
  numberLineInitialState,
  numberLineReducer,
  type NumberLineState,
} from './numberline/numberline'

export interface ToolEntry<S> {
  tool: ToolModule<S>
  path: string
  blurb: string
  intro: string
}

export const countersEntry: ToolEntry<CountersState> = {
  tool: {
    id: 'counters',
    name: 'Two-Color Counter Mat',
    initialState: countersInitialState,
    reducer: countersReducer,
    describeAria: describeCounters,
    Component: CounterMat,
  },
  path: '/tools/counters',
  blurb:
    'Drag yellow +1 chips and red \u22121 chips on a 3D mat. Touch them together to make a zero pair.',
  intro:
    'Yellow chips are positive 1. Red chips are negative 1. Drag a yellow chip and a red chip together and they make a zero pair. To subtract, add zero pairs, then take yellow chips away. Simple view keeps the original mat.',
}

export const numberLineEntry: ToolEntry<NumberLineState> = {
  tool: {
    id: 'numberline',
    name: 'Interactive Number Line',
    initialState: numberLineInitialState,
    reducer: numberLineReducer,
    describeAria: describeNumberLine,
    Component: NumberLineLab,
  },
  path: '/tools/number-line',
  blurb:
    'Drag a hopper along a 3D number line from \u221210 to 10. Arcs show each jump, and the equation builds as you go.',
  intro:
    'A hopper sits on a number line from negative 10 to positive 10. Drag it right to add or left to subtract. Each jump leaves an arc, and the equation builds as you go. Simple view keeps the original line.',
}

export const fractionBarsEntry: ToolEntry<FractionBarsState> = {
  tool: {
    id: 'fractionBars',
    name: 'Fraction Bar Lab',
    initialState: fractionBarsInitialState,
    reducer: fractionBarsReducer,
    describeAria: describeFractionBars,
    Component: FractionLab,
  },
  path: '/tools/fraction-bars',
  blurb:
    'Split whole bars into fraction blocks, snap them together, and stack them to compare.',
  intro:
    'Whole bars sit on a table. Tap a bar to split it into equal parts. Drag parts so they snap together. Stack one row on another. If they match, they line up and glow. If not, the gap shows what is left over or missing. Simple view keeps the original bars.',
}

export interface ToolCard {
  id: string
  name: string
  path: string
  blurb: string
}

function toCard(entry: {
  tool: { id: string; name: string }
  path: string
  blurb: string
}): ToolCard {
  return {
    id: entry.tool.id,
    name: entry.tool.name,
    path: entry.path,
    blurb: entry.blurb,
  }
}

export const toolCards: ToolCard[] = [
  toCard(countersEntry),
  toCard(numberLineEntry),
  toCard(fractionBarsEntry),
]

export const plannedTools = [
  'Snap Cube Workbench',
  'Algebra Tile Board',
  'Coordinate Plane',
  'Ratio Table',
  'Geoboard',
  'Net Folder',
  'Dice and Spinner',
  'Ruler and Protractor',
] as const
