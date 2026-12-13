import type { ToolModule } from '../types'
import { CountersTool } from './counters/CountersTool'
import {
  countersInitialState,
  countersReducer,
  describeCounters,
  type CountersState,
} from './counters/counters'
import { FractionBarsTool } from './fractionBars/FractionBarsTool'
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
    Component: FractionBarsTool,
  },
  path: '/tools/fraction-bars',
  blurb: 'Shade two bars that are the same length and compare the fractions.',
  intro:
    'Each bar is one whole, split into equal parts. Shade parts on Bar A and Bar B. The bars are the same length, so you can compare them by looking and by the numbers.',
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
