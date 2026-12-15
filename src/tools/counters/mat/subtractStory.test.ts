import { describe, expect, it } from 'vitest'
import {
  storyEquation,
  storyIntact,
  storyStep,
  type SubtractStory,
} from './subtractStory'

const story: SubtractStory = {
  start: 2,
  take: 3,
  startIds: [1, 2],
  takeIds: [3, 5, 7],
  redIds: [4, 6, 8],
}

describe('2 − 3 subtraction story', () => {
  it('writes the start and each zero pair as +0', () => {
    expect(storyEquation(story, 0)).toBe('2 + 0 + 0 + 0 = +2')
    expect(storyStep(story, 0).announcement).toMatch(/not the answer yet/)
    expect(storyStep(story, 0).done).toBe(false)
  })

  it('shows the take-away one chip at a time', () => {
    expect(storyEquation(story, 1)).toBe('2 \u2212 1 + 0 + 0 = +1')
    expect(storyEquation(story, 2)).toBe('2 \u2212 2 + 0 = 0')
  })

  it('lands on 2 − 3 = −1 and celebrates', () => {
    const done = storyStep(story, 3)
    expect(done.equation).toBe('2 \u2212 3 = \u22121')
    expect(done.announcement).toBe('Yes! 2 \u2212 3 = \u22121.')
    expect(done.done).toBe(true)
    expect(done.sound).toBe('success')
  })

  it('stays intact only while the start and the red chips remain', () => {
    const chips = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => ({ id }))
    expect(storyIntact(story, chips)).toBe(true)
    expect(
      storyIntact(
        story,
        chips.filter((chip) => chip.id !== 3),
      ),
    ).toBe(true)
    expect(
      storyIntact(
        story,
        chips.filter((chip) => chip.id !== 1),
      ),
    ).toBe(false)
    expect(
      storyIntact(
        story,
        chips.filter((chip) => chip.id !== 4),
      ),
    ).toBe(false)
  })
})
