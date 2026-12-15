import type { StageSound } from '../../../stage/sounds'

/** Last step index of Show 2 − 3. */
export const STORY_LAST = 4

export interface StoryBeat {
  sentence: string
  equation: string
  sound: StageSound
  done: boolean
}

function clampStep(step: number): number {
  if (!Number.isInteger(step) || step < 0) return 0
  if (step > STORY_LAST) return STORY_LAST
  return step
}

const BEATS: StoryBeat[] = [
  {
    sentence: 'Start with 2 yellow chips.',
    equation: '2',
    sound: 'pop',
    done: false,
  },
  {
    sentence: 'You need to take away 3 yellow chips. You only have 2.',
    equation: '2',
    sound: 'pop',
    done: false,
  },
  {
    sentence:
      'Add a zero pair. Now you have 3 yellow chips to take away. One yellow and one red make zero, so you still have 2.',
    equation: '3 + (\u22121) = 2',
    sound: 'pair',
    done: false,
  },
  {
    sentence: 'Take away the 3 yellow chips.',
    equation: '2 \u2212 3 = \u22121',
    sound: 'pop',
    done: false,
  },
  {
    sentence: '1 red chip is left. So 2 \u2212 3 = \u22121.',
    equation: '2 \u2212 3 = \u22121',
    sound: 'success',
    done: true,
  },
]

export function storyBeat(step: number): StoryBeat {
  return BEATS[clampStep(step)] ?? BEATS[0]
}

export function storyDone(step: number): boolean {
  return storyBeat(step).done
}
