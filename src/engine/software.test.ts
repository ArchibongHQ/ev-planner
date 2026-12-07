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

  it('pins every car’s score — a drift in the data wording or the rule must fail loudly, not silently rescore', () => {
    const expected: Record<string, number> = {
      'byd-atto3-6048': 3,
      'xpeng-g6-685': 3,
      'xpeng-g6-808': 3,
      'byd-song-plus-718': 3,
      'byd-sealion7-825': 3,
      'byd-dolphin-6048': 3,
      'byd-seagull-3888': 3,
      'tesla-modely-lr': 3,
      'zeekr-7x-75': 1,
      'leapmotor-c10-bev-699': 1,
      'geely-ex5-6022': 1,
      'byd-tang-1088': 3,
      'xiaomi-yu7-std': 0,
      'xiaomi-yu7-pro': 0,
      'xiaomi-yu7-max': 0,
      'byd-seal-825': 3,
      'byd-han-854': 3,
      'nio-et5-75': 1,
      'nio-es6-75': 1,
      'zeekr-001-95': 1,
      'zeekr-x-66': 1,
      'li-l6-erev': 0,
      'deepal-s07-7997': 0,
      'xpeng-g9-782': 3,
      'xpeng-p7-827': 3,
      'xpeng-mona-m03-622': 1,
      'tesla-model3-lr': 3,
      'hyundai-ioniq5-774': 5,
      'kia-ev6-774': 5,
      'kia-ev9-998': 5,
      'mg-mg4-64': 4,
      'vw-id4-77': 1,
      'volvo-ex30-69': 3,
      'chery-omoda-e5-61': 1,
      'neta-x-636': 0,
    }
    for (const m of all) {
      expect(softwareScore(m).score, m.id).toBe(expected[m.id])
    }
  })
})
