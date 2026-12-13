/** Spoken and written forms for integers shown to 6th graders. */

export function spokenInteger(value: number): string {
  if (value === 0) return 'zero'
  if (value > 0) return `positive ${value}`
  return `negative ${Math.abs(value)}`
}

/** Negatives use a real minus sign. Positives have no plus sign. */
export function plainInteger(value: number): string {
  if (value < 0) return `\u2212${Math.abs(value)}`
  return String(value)
}

export function integersBetween(min: number, max: number): number[] {
  const values: number[] = []
  for (let value = min; value <= max; value += 1) values.push(value)
  return values
}
