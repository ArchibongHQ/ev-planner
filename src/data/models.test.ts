import { describe, expect, it } from 'vitest'
import models from './models.json'

describe('catalogue — Xiaomi YU7 lineup', () => {
  it('lists 35 cars', () => {
    expect(models.length).toBe(35)
  })

  it('lists all three YU7 watchlist trims — Long Range, Pro, Max', () => {
    const yu7 = models.filter((m) => m.brand === 'Xiaomi')
    expect(yu7.map((m) => m.id).sort()).toEqual([
      'xiaomi-yu7-max',
      'xiaomi-yu7-pro',
      'xiaomi-yu7-std',
    ])
    // Every YU7 is watchlist-only, never on the default shortlist
    for (const m of yu7) {
      expect(m.watchlist).toBe(true)
      expect(m.defaultShortlist).toBe(false)
    }
  })

  it('YU7 Pro is verified: ¥279,900, 96.3 kWh LFP, 770 km CLTC, AWD 365 kW', () => {
    const pro = models.find((m) => m.id === 'xiaomi-yu7-pro')!
    expect(pro.chinaPriceCny).toBe(279900)
    expect(pro.chinaPriceUsd).toBe(42027)
    expect(pro.batteryGrossKwh).toBe(96.3)
    expect(pro.batteryChemistry).toBe('LFP')
    expect(pro.rangeKm).toBe(770)
    expect(pro.motorKw).toBe(365)
    expect(pro.torqueNm).toBe(690)
    expect(pro.accel0To100S).toBe(4.27)
    expect(pro.drive).toBe('AWD')
  })

  it('YU7 Max is verified: ¥329,900, 101.7 kWh NMC, 760 km CLTC, AWD 508 kW', () => {
    const max = models.find((m) => m.id === 'xiaomi-yu7-max')!
    expect(max.chinaPriceCny).toBe(329900)
    expect(max.chinaPriceUsd).toBe(49535)
    expect(max.batteryGrossKwh).toBe(101.7)
    expect(max.batteryChemistry).toBe('NMC')
    expect(max.rangeKm).toBe(760)
    expect(max.motorKw).toBe(508)
    expect(max.torqueNm).toBe(866)
    expect(max.accel0To100S).toBe(3.23)
    expect(max.drive).toBe('AWD')
  })

  it('the old Standard entry is renamed Long Range — Xiaomi renamed it in May 2026 (id kept stable so share links do not break)', () => {
    const lr = models.find((m) => m.id === 'xiaomi-yu7-std')!
    expect(lr.trim).toBe('Long Range 96.3 kWh')
    expect(lr.chinaPriceCny).toBe(253500)
    expect(lr.rangeKm).toBe(835)
  })
})
