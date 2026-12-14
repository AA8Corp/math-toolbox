import type { ToolModule } from '../types'
import { CountersTool } from './counters/CountersTool'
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
import { NumberLineTool } from './numberline/NumberLineTool'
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
    Component: CountersTool,
  },
  path: '/tools/counters',
  blurb:
    'Put yellow +1 counters and red \u22121 counters on a mat. A yellow and a red together make a zero pair.',
  intro:
    'Yellow counters count as positive 1. Red counters count as negative 1. One yellow and one red make a zero pair, and zero pairs do not change the value.',
}

export const numberLineEntry: ToolEntry<NumberLineState> = {
  tool: {
    id: 'numberline',
    name: 'Interactive Number Line',
    initialState: numberLineInitialState,
    reducer: numberLineReducer,
    describeAria: describeNumberLine,
    Component: NumberLineTool,
  },
  path: '/tools/number-line',
  blurb:
    'Start on a number from \u221210 to 10, then jump by adding or subtracting.',
  intro:
    'The line runs from negative 10 to positive 10. Choose a starting point, set a jump size, then jump left or right. The equation updates with every jump.',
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
