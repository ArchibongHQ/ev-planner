import { describe, expect, it } from 'vitest'
import { checkAgeLimit, checkExportCompliance, daysBetween, importTimelineDays } from './import180'

describe('180-day export-compliance calculator (plan §1.2)', () => {
  it('boundary: 179 days needs the manufacturer letter, 180 days exports normally', () => {
    const at179 = checkExportCompliance('2026-01-01', '2026-06-29')!
    expect(daysBetween('2026-01-01', '2026-06-29')).toBe(179)
    expect(at179.needsManufacturerLetter).toBe(true)
    expect(at179.branch).toBe('letter-required')
    const at180 = checkExportCompliance('2026-01-01', '2026-06-30')!
    expect(daysBetween('2026-01-01', '2026-06-30')).toBe(180)
    expect(at180.needsManufacturerLetter).toBe(false)
    expect(at180.branch).toBe('normal')
  })

  it('earliest normal export is registration + 180 days', () => {
    const r = checkExportCompliance('2026-03-15', '2026-05-01')!
    expect(r.daysSinceRegistration).toBe(47)
    expect(r.earliestNormalExportIso).toBe('2026-09-11')
  })

  it('cites the notice, not the old "ban" wording', () => {
    const r = checkExportCompliance('2026-01-01', '2026-06-30')!
    expect(r.notice).toMatch(/648/)
    expect(r.notice).toMatch(/1 Jan 2026/)
  })

  it('returns null for an unparseable date', () => {
    expect(checkExportCompliance('not-a-date', '2026-06-30')).toBeNull()
  })

  it('timeline: a fresh car waits ~6 months before shipping', () => {
    const t = importTimelineDays(180)
    expect(t.reserveToShipDays).toBe(180)
    expect(t.shipDays).toBe('30–45 days at sea')
    expect(t.clearDays).toBe('5–10 working days')
  })

  it('age limit: over 12 years will not clear, 11–12 at the limit, 9–10 near it', () => {
    expect(checkAgeLimit(2013, 2026).level).toBe('over')
    expect(checkAgeLimit(2013, 2026).message).toMatch(/will not clear/)
    expect(checkAgeLimit(2015, 2026).level).toBe('at-limit')
    expect(checkAgeLimit(2016, 2026).level).toBe('near')
    expect(checkAgeLimit(2017, 2026).level).toBe('near')
    expect(checkAgeLimit(2020, 2026).level).toBe('ok')
    expect(checkAgeLimit(2025, 2026).ageYears).toBe(1)
  })

  it('age limit: a future model year is 0 years old, never negative', () => {
    expect(checkAgeLimit(2030, 2026).ageYears).toBe(0)
    expect(checkAgeLimit(2030, 2026).level).toBe('ok')
  })
})
