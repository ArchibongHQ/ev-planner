import { describe, expect, it } from 'vitest'
import {
  acChargeHours,
  blendedCostPerKm,
  costPerKmTable,
  dcChargeHours10To80,
  effectiveAcKw,
  monthlyWallKwh,
  solarKwpBand,
  solarKwpForDriving,
} from './charging'

describe('charging & solar engine (plan §1.7)', () => {
  it('1,000 km/month needs ~1.8 kWp in the worst month', () => {
    expect(solarKwpForDriving(1000)).toBeCloseTo(1.79, 1)
    const band = solarKwpBand(1000)
    expect(band.lowKwp).toBeCloseTo(1.79, 1)
    expect(band.highKwp).toBeCloseTo(2.03, 1)
  })

  it('scales: 2,000 km/month needs ~3.6 kWp worst-month', () => {
    expect(solarKwpForDriving(2000)).toBeCloseTo(3.58, 1)
  })

  it('needs less PV in average sun than in the worst month', () => {
    expect(solarKwpForDriving(1000, 15, 5.3)).toBeLessThan(solarKwpForDriving(1000, 15, 4.1))
    expect(solarKwpForDriving(1000, 15, 5.3)).toBeCloseTo(1.38, 1)
  })

  it('monthly wall energy at 15 kWh/100 km + 10% losses is 165 kWh for 1,000 km', () => {
    expect(monthlyWallKwh(1000)).toBeCloseTo(165, 0)
  })

  it('caps AC power at the car on-board charger, not the wallbox', () => {
    expect(effectiveAcKw(22, 7)).toBe(7)
    expect(effectiveAcKw(7, 11)).toBe(7)
    expect(effectiveAcKw(22, null)).toBe(22)
  })

  it('G6 68.5 kWh takes ~11 h on a 7 kW home charger', () => {
    expect(acChargeHours(68.5, 7, 7)).toBeCloseTo(10.9, 0)
  })

  it('G6 10–80% takes ~1 h on Nigeria fastest public DC (60 kW)', () => {
    expect(dcChargeHours10To80(68.5, 60)).toBeCloseTo(0.8, 1)
  })

  it('cost/km table: solar ₦0, Band A ₦31–36, public DC ₦75, petrol ₦93–105', () => {
    const t = costPerKmTable()
    const by = new Map(t.map((r) => [r.source, r]))
    expect(by.get('Solar — marginal (sunk system)')!.nairaPerKm).toBe(0)
    expect(by.get('Grid — Band A')!.nairaPerKm).toBeCloseTo(31.4, 0)
    expect(by.get('Public DC')!.nairaPerKm).toBe(75)
    const petrol = by.get('Petrol — comparison car (30 mpg)')!
    expect(petrol.nairaPerKm).toBeCloseTo(93.3, 0)
    expect(petrol.nairaPer1000Km).toBeCloseTo(93296, 0) // 1190 × 7.84 L/100 km × 10
  })

  it('generator charging is the trap: ₦78/km, worse than public DC', () => {
    const t = costPerKmTable()
    const gen = t.find((r) => r.source.startsWith('Generator'))!
    expect(gen.nairaPerKwh).toBe(522) // PriceRadar 2026
    expect(gen.nairaPerKm).toBeCloseTo(78.3, 0) // 522 × 15 kWh/100 km
    expect(gen.nairaPerKm).toBeGreaterThan(t.find((r) => r.source === 'Public DC')!.nairaPerKm)
  })

  it('blended mix: public DC-heavy is barely cheaper than petrol', () => {
    const dcHeavy = blendedCostPerKm({ solar: 0, grid: 0, publicAc: 0.1, publicDc: 0.9 })
    expect(dcHeavy).toBeGreaterThan(65)
    expect(dcHeavy).toBeLessThan(93.3)
    const solarHeavy = blendedCostPerKm({ solar: 0.8, grid: 0.2, publicAc: 0, publicDc: 0 })
    expect(solarHeavy).toBeCloseTo(6.3, 0)
  })

  it('normalises a mix that does not add to 100% — 120% blends like its normalised form', () => {
    const over = blendedCostPerKm({ solar: 0.8, grid: 0.4, publicAc: 0, publicDc: 0 })
    const exact = blendedCostPerKm({ solar: 0.8 / 1.2, grid: 0.4 / 1.2, publicAc: 0, publicDc: 0 })
    expect(over).toBeCloseTo(exact, 6)
    // 2/3 solar (₦0) + 1/3 Band A (₦31.4) ≈ ₦10.5/km.
    expect(over).toBeCloseTo(10.5, 0)
    expect(blendedCostPerKm({ solar: 0, grid: 0, publicAc: 0, publicDc: 0 })).toBe(0)
  })
})
