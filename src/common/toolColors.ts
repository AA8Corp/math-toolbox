/**
 * Colors for the math objects themselves.
 * Text pairs are checked in toolColors.test.ts against WCAG AA (4.5:1).
 * Filled bars are checked against the page for UI contrast (3:1).
 */
export const toolColors = {
  positiveFill: '#facc15',
  positiveInk: '#18181b',
  positiveEdge: '#854d0e',
  negativeFill: '#b91c1c',
  negativeInk: '#ffffff',
  negativeEdge: '#7f1d1d',
  barA: '#5b21b6',
  barB: '#0e7490',
  barEmpty: '#ffffff',
  barEdge: '#3f3f46',
  page: '#ffffff',
} as const
