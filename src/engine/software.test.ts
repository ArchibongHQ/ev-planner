import { describe, expect, it } from 'vitest'
import models from '../data/models.json'
import type { EvModel } from './selection'
import { softwareScore } from './software'

const all = models as unknown as EvModel[]

describe('softwareScore — 0–5 derived scorecard (features G5)', () => {
  it('scores the G6 3/5: native English, CarPlay in some form, no workaround needed', () => {
    const g6 = all.find((m) => m.id === 'xpeng-g6-685')!
    const s = softwareScore(g6)
    expect(s.max).toBe(5)
    expect(s.score).toBe(3)
    expect(s.points.map((p) => p.earned)).toEqual([true, true, true, false, false])
  })

  it('a fully export-ready car scores 5/5', () => {
    const g6 = all.find((m) => m.id === 'xpeng-g6-685')!
    const ideal: EvModel = { ...g6, appNeedsChineseNumber: false, appTransferRequiredInChina: false }
    expect(softwareScore(ideal).score).toBe(5)
  })

  it('every car in the catalogue scores within 0–5', () => {
    for (const m of all) {
      const s = softwareScore(m)
      expect(s.score).toBeGreaterThanOrEqual(0)
      expect(s.score).toBeLessThanOrEqual(5)
      expect(s.points).toHaveLength(5)
    }
  })
})
