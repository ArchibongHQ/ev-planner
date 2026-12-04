import { describe, expect, it } from 'vitest'
import { computeTco, sohBand } from './money'

describe('money engine — TCO vs the replacement car (plan §1.7)', () => {
  const base = {
    evLandedNgn: 44270000, // G6 Scenario B
    replacementPriceNgn: 40000000, // RAV4-class petrol SUV
    monthlyKm: 1000,
    evCostPerKmNgn: 0, // solar at the margin
    petrolCostPerKmNgn: 110, // 24–26 mpg SUV
    evInsurancePerYearNgn: 2213500, // 5% of ₦44.27m
    petrolInsurancePerYearNgn: 1500000,
    wallboxNgn: 850000,
    evMaintenancePerYearNgn: 300000,
    petrolMaintenancePerYearNgn: 600000,
    years: 5,
    resaleRetention: 0.5,
  }

  it('payback is computed vs the replacement car, and fuel saving is ~₦1.32m/yr', () => {
    const r = computeTco(base)
    expect(r.annualFuelSavingNgn).toBeCloseTo(1320000, 0)
    // Insurance + maintenance eat part of the fuel saving.
    expect(r.annualNetSavingNgn).toBeLessThan(r.annualFuelSavingNgn)
    expect(r.paybackYears).not.toBeNull()
  })

  it('fuel alone never repays the outlay vs a paid-off old car', () => {
    // Paid-off Corolla worth ₦8.5m as the "replacement": incremental ≈ ₦36m.
    const r = computeTco({ ...base, replacementPriceNgn: 8500000, petrolCostPerKmNgn: 93.3 })
    expect(r.incrementalOutlayNgn).toBeGreaterThan(35000000)
    expect(r.paybackYears!).toBeGreaterThan(30)
  })

  it('Scenario A (no IDEC) is worse than Scenario B on every line', () => {
    const a = computeTco({ ...base, evLandedNgn: 56750000, evInsurancePerYearNgn: 2837500 })
    const b = computeTco(base)
    expect(a.fiveYearEvTotalNgn).toBeGreaterThan(b.fiveYearEvTotalNgn)
    expect(a.paybackYears!).toBeGreaterThan(b.paybackYears!)
  })

  it('no net saving means no payback — never a fake number', () => {
    const r = computeTco({ ...base, evCostPerKmNgn: 200, petrolCostPerKmNgn: 93.3 })
    expect(r.paybackYears).toBeNull()
  })

  it('range after 5 years at 2.3%/yr degradation is ~89%', () => {
    const r = computeTco(base)
    expect(r.rangeAfterYearsPct).toBeCloseTo(0.89, 1)
  })

  it('SoH bands: >90 strong, 85–90 fine, 80–85 ask questions, <80 walk away', () => {
    expect(sohBand(95)).toMatch(/Strong/)
    expect(sohBand(87)).toMatch(/Fine/)
    expect(sohBand(82)).toMatch(/Ask questions/)
    expect(sohBand(75)).toMatch(/Walk away/)
  })
})
