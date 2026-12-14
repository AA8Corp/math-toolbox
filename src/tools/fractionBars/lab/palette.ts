/**
 * One color per denominator, like a classroom set of fraction tiles.
 * Ink is the label color on that fill. Contrast is checked in palette.test.ts.
 */
export interface DenomStyle {
  denominator: number
  name: string
  plural: string
  fill: string
  ink: string
}

export const DENOM_STYLES: DenomStyle[] = [
  {
    denominator: 1,
    name: 'whole',
    plural: 'wholes',
    fill: '#f4efe6',
    ink: '#292524',
  },
  {
    denominator: 2,
    name: 'half',
    plural: 'halves',
    fill: '#c2410c',
    ink: '#ffffff',
  },
  {
    denominator: 3,
    name: 'third',
    plural: 'thirds',
    fill: '#a16207',
    ink: '#fffbeb',
  },
  {
    denominator: 4,
    name: 'fourth',
    plural: 'fourths',
    fill: '#15803d',
    ink: '#ffffff',
  },
  {
    denominator: 5,
    name: 'fifth',
    plural: 'fifths',
    fill: '#1d4ed8',
    ink: '#ffffff',
  },
  {
    denominator: 6,
    name: 'sixth',
    plural: 'sixths',
    fill: '#6d28d9',
    ink: '#ffffff',
  },
  {
    denominator: 8,
    name: 'eighth',
    plural: 'eighths',
    fill: '#be185d',
    ink: '#ffffff',
  },
  {
    denominator: 10,
    name: 'tenth',
    plural: 'tenths',
    fill: '#0f766e',
    ink: '#ffffff',
  },
  {
    denominator: 12,
    name: 'twelfth',
    plural: 'twelfths',
    fill: '#334155',
    ink: '#ffffff',
  },
]

export function denomStyle(denominator: number): DenomStyle {
  const found = DENOM_STYLES.find((style) => style.denominator === denominator)
  return found ?? DENOM_STYLES[0]
}
