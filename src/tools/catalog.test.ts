import { describe, expect, it } from 'vitest'
import { TOOL_IDS } from '../types'
import {
  countersEntry,
  fractionBarsEntry,
  numberLineEntry,
  plannedTools,
  toolCards,
} from './catalog'

describe('tool catalog', () => {
  it('ships the first three frozen tool ids', () => {
    expect(countersEntry.tool.id).toBe('counters')
    expect(numberLineEntry.tool.id).toBe('numberline')
    expect(fractionBarsEntry.tool.id).toBe('fractionBars')
    for (const card of toolCards) {
      expect(TOOL_IDS).toContain(card.id)
    }
  })

  it('uses unique paths', () => {
    const paths = toolCards.map((card) => card.path)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('keeps the later tools named but not linked', () => {
    expect(plannedTools).toHaveLength(8)
    expect(toolCards.map((card) => card.name)).not.toEqual(
      expect.arrayContaining([...plannedTools]),
    )
  })
})
