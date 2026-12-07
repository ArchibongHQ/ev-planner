import { describe, expect, it } from 'vitest'
import { computeLandedCost, G6_WORKED_EXAMPLE } from './landedCost'

describe('landed cost — G6 worked example (plan §1.6)', () => {
  const r = computeLandedCost(G6_WORKED_EXAMPLE)
  const a = r.scenarios.find((s) => s.id === 'A')!
  const b = r.scenarios.find((s) => s.id === 'B')!
  const c = r.scenarios.find((s) => s.id === 'C')!
  const d = r.scenarios.find((s) => s.id === 'D')!

  it('reproduces CIF $28,945', () => {
    expect(r.cifUsd).toBe(28945)
    expect(r.cifNgn).toBe(40061617)
  })

  it('reproduces Scenario A $41,002 ≈ ₦56.75m', () => {
    expect(a.customsTotalUsd).toBe(11458)
    expect(a.customsShareOfCif).toBeCloseTo(0.396, 2)
    expect(a.landedUsd).toBe(41002)
    expect(a.landedNgn).toBe(56749228)
  })

  it('reproduces Scenario B $31,989 ≈ ₦44.27m', () => {
    expect(b.customsTotalUsd).toBe(2445)
    expect(b.landedUsd).toBe(31989)
    expect(b.landedNgn).toBe(44274695)
  })

  it('reproduces the IDEC swing $9,013 ≈ ₦12.47m and the B low end $29,544', () => {
    expect(r.idecSavingUsd).toBe(9013)
    expect(r.idecSavingNgn).toBe(12474533)
    expect(r.scenarioBLowUsd).toBe(29544)
  })

  it('Scenario C is a comparison stack, not a plan', () => {
    expect(c.warning).toMatch(/stale/i)
    expect(c.landedUsd).toBeGreaterThan(0)
  })

  it('is FX-sensitive: a weaker naira raises the naira landed cost', () => {
    const weak = computeLandedCost({ ...G6_WORKED_EXAMPLE, fxUsdNgn: 1500 })
    const strong = computeLandedCost({ ...G6_WORKED_EXAMPLE, fxUsdNgn: 1200 })
    expect(weak.scenarios[0].landedNgn).toBeGreaterThan(strong.scenarios[0].landedNgn)
    // USD totals do not move with FX except the NGN-denominated post-CIF lines.
    expect(weak.scenarios[0].landedUsd).toBeLessThanOrEqual(r.scenarios[0].landedUsd)
  })

  it('Scenario D is the Fenix exemption reading: ETLS + CISS only, near the B low end', () => {
    expect(d.customsTotalUsd).toBe(145 + 274) // ETLS 0.5% of CIF + CISS 1% of FOB
    expect(d.landedUsd).toBe(29963)
    expect(d.landedUsd).toBeGreaterThan(r.scenarioBLowUsd)
    expect(d.landedUsd).toBeLessThan(b.landedUsd)
    expect(d.warning).toMatch(/Fenix/)
  })

  it('returns all four scenarios, never a single number', () => {
    expect(r.scenarios).toHaveLength(4)
    expect(r.scenarios.map((s) => s.id)).toEqual(['A', 'B', 'C', 'D'])
  })

  it('scales with a different purchase price', () => {
    const cheap = computeLandedCost({ ...G6_WORKED_EXAMPLE, purchaseUsd: 15000 })
    expect(cheap.cifUsd).toBe(17395)
    expect(cheap.scenarios[0].landedUsd).toBeLessThan(41002)
  })
})
