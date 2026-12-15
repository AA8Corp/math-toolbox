import type { StageSound } from '../../../stage/sounds'

/**
 * A subtraction built with a starting pile plus zero pairs.
 * The chips you take away are the yellow halves of those pairs.
 * Until they are gone, each pair is written as +0, not as part of the answer.
 */
export interface SubtractStory {
  start: number
  take: number
  startIds: number[]
  takeIds: number[]
  redIds: number[]
}

export interface StoryStep {
  equation: string
  announcement: string
  sound: StageSound
  done: boolean
}

function signed(value: number): string {
  if (value > 0) return `+${value}`
  if (value < 0) return `\u2212${Math.abs(value)}`
  return '0'
}

function zeros(count: number): string {
  return Array.from({ length: count }, () => '0').join(' + ')
}

export function storyEquation(story: SubtractStory, removed: number): string {
  const taken = Math.min(Math.max(removed, 0), story.take)
  const pairsLeft = story.take - taken
  const value = story.start - taken
  if (taken === 0) {
    return `${story.start} + ${zeros(pairsLeft)} = ${signed(story.start)}`
  }
  if (taken < story.take) {
    const rest = pairsLeft > 0 ? ` + ${zeros(pairsLeft)}` : ''
    return `${story.start} \u2212 ${taken}${rest} = ${signed(value)}`
  }
  return `${story.start} \u2212 ${story.take} = ${signed(story.start - story.take)}`
}

export function storyStep(story: SubtractStory, removed: number): StoryStep {
  const taken = Math.min(Math.max(removed, 0), story.take)
  const equation = storyEquation(story, taken)
  if (taken === 0) {
    return {
      equation,
      done: false,
      sound: 'pair',
      announcement: `This models ${story.start} \u2212 ${story.take}. Start with ${story.start}. Each ring is a zero pair, written as +0, so the value is still ${signed(story.start)}. That is not the answer yet. Take the yellow chip off each ring.`,
    }
  }
  if (taken < story.take) {
    const left = story.take - taken
    const more = left === 1 ? '1 more yellow chip' : `${left} more yellow chips`
    return {
      equation,
      done: false,
      sound: 'pop',
      announcement: `Took away ${taken}. ${equation}. ${more} to go.`,
    }
  }
  return {
    equation,
    done: true,
    sound: 'success',
    announcement: `Yes! ${equation}.`,
  }
}

export function removedTakeCount(
  story: SubtractStory,
  chips: { id: number }[],
): number {
  const present = new Set(chips.map((chip) => chip.id))
  return story.takeIds.filter((id) => !present.has(id)).length
}

/** The start chips and the red halves are still on the mat. */
export function storyIntact(
  story: SubtractStory,
  chips: { id: number }[],
): boolean {
  const present = new Set(chips.map((chip) => chip.id))
  return (
    story.startIds.every((id) => present.has(id)) &&
    story.redIds.every((id) => present.has(id))
  )
}
