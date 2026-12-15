import { describe, expect, it } from 'vitest'
import { STORY_LAST, storyBeat, storyDone } from './subtractStory'

describe('Show 2 − 3 story', () => {
  it('starts with 2 yellow chips', () => {
    expect(storyBeat(0).sentence).toBe('Start with 2 yellow chips.')
    expect(storyBeat(0).equation).toBe('2')
    expect(storyBeat(0).done).toBe(false)
  })

  it('says you cannot take away 3 yet', () => {
    expect(storyBeat(1).sentence).toMatch(/only have 2/)
    expect(storyBeat(1).equation).toBe('2')
  })

  it('adds a zero pair without changing the 2', () => {
    const beat = storyBeat(2)
    expect(beat.sentence).toMatch(/zero pair/)
    expect(beat.sentence).toMatch(/still have 2/)
    expect(beat.equation).toBe('3 + (\u22121) = 2')
  })

  it('takes the yellow chips away and lands on 2 − 3 = −1', () => {
    expect(storyBeat(3).sentence).toBe('Take away the 3 yellow chips.')
    expect(storyBeat(3).equation).toBe('2 \u2212 3 = \u22121')
    const last = storyBeat(STORY_LAST)
    expect(last.sentence).toBe('1 red chip is left. So 2 \u2212 3 = \u22121.')
    expect(last.equation).toBe('2 \u2212 3 = \u22121')
    expect(last.done).toBe(true)
    expect(last.sound).toBe('success')
    expect(storyDone(STORY_LAST)).toBe(true)
    expect(storyDone(0)).toBe(false)
  })
})
