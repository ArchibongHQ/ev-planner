/**
 * 180-day export-compliance calculator — pure functions, no UI imports.
 *
 * The rule (approved plan §1.2): under Notice 商贸函〔2025〕648号
 * (11 Nov 2025, effective 1 Jan 2026), a car registered UNDER 180 days
 * before the export-licence application needs a manufacturer-issued,
 * sealed after-sales confirmation letter naming the destination, the VIN
 * and the service outlet. At 180 days or more it exports normally. The
 * check is on the FIRST-REGISTRATION DATE, not on mileage. This is not
 * a ban — the earlier "ban" wording is out of date.
 */

export const NOTICE_REF = 'Notice 商贸函〔2025〕648号 (11 Nov 2025, effective 1 Jan 2026)'

const DAY_MS = 24 * 60 * 60 * 1000

export function parseDate(iso: string): Date | null {
  const d = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? null : d
}

export function daysBetween(fromIso: string, toIso: string): number | null {
  const from = parseDate(fromIso)
  const to = parseDate(toIso)
  if (!from || !to) return null
  return Math.floor((to.getTime() - from.getTime()) / DAY_MS)
}

export interface ExportCompliance {
  daysSinceRegistration: number
  needsManufacturerLetter: boolean
  earliestNormalExportIso: string
  branch: 'normal' | 'letter-required'
  checklist: string[]
  notice: string
}

export function checkExportCompliance(
  firstRegistrationIso: string,
  exportApplicationIso: string,
): ExportCompliance | null {
  const days = daysBetween(firstRegistrationIso, exportApplicationIso)
  const reg = parseDate(firstRegistrationIso)
  if (days === null || !reg) return null
  const earliest = new Date(reg.getTime() + 180 * DAY_MS)
  const earliestIso = earliest.toISOString().slice(0, 10)
  if (days >= 180) {
    return {
      daysSinceRegistration: days,
      needsManufacturerLetter: false,
      earliestNormalExportIso: earliestIso,
      branch: 'normal',
      checklist: [
        'Car is 180+ days from first registration — normal used-car export.',
        'Confirm the export licence is held by a licensed exporter.',
        'Proceed to inspection, then shipping.',
      ],
      notice: NOTICE_REF,
    }
  }
  return {
    daysSinceRegistration: days,
    needsManufacturerLetter: true,
    earliestNormalExportIso: earliestIso,
    branch: 'letter-required',
    checklist: [
      `Only ${days} days since first registration — under the 180-day line.`,
      'Get a manufacturer-issued, sealed after-sales confirmation letter naming the destination, the VIN and the service outlet.',
      'Without the letter, either wait until ' + earliestIso + ' or pick a different car.',
      'This is the "zero-mileage used car" rule: register, hold six months, then export.',
    ],
    notice: NOTICE_REF,
  }
}

/** Timeline from reservation to on-the-road, in days (plan §1.6). */
export function importTimelineDays(waitFor180Days: number): {
  reserveToShipDays: number
  shipDays: string
  clearDays: string
  totalDays: string
} {
  const ship = 30 + waitFor180Days
  return {
    reserveToShipDays: waitFor180Days,
    shipDays: '30–45 days at sea',
    clearDays: '5–10 working days',
    totalDays: `about ${ship + 10}–${ship + 20} days from reservation`,
  }
}

export interface AgeLimitCheck {
  ageYears: number
  level: 'ok' | 'near' | 'at-limit' | 'over'
  message: string
}

/**
 * Age-limit warning (features G2, spec (d)4). Sources disagree on the limit
 * — 9 / 10 / 12 / 15 years across sources — so the planner flags proximity
 * to the two 2026 readings it can cite (EV24: 10 years, 2016 or newer in
 * 2026; Fenix: 12 years, rates checked 8 Nov 2026) instead of asserting one
 * number. A buyer could otherwise reserve a car that cannot clear.
 */
export function checkAgeLimit(modelYear: number, currentYear: number = new Date().getFullYear()): AgeLimitCheck {
  // A future model year is 0 years old, never negative — the input lets the
  // buyer type past its max, and "-4 years old" would read as a bug.
  const age = Math.max(0, currentYear - modelYear)
  if (age > 12) {
    return {
      ageYears: age,
      level: 'over',
      message: `Over 12 years old — used cars over 12 years old will not clear under the current reading (Fenix Telematics, rates checked 8 Nov 2026). Do not reserve this car.`,
    }
  }
  if (age >= 11) {
    return {
      ageYears: age,
      level: 'at-limit',
      message: `At the 12-year limit (Fenix, Nov 2026) — and past EV24's 10-year reading for 2026. Re-check the limit with your clearing agent before reserving.`,
    }
  }
  if (age >= 9) {
    return {
      ageYears: age,
      level: 'near',
      message: `Within 3 years of the age limits in circulation (10 years per EV24, 12 per Fenix, 2026 readings) — confirm the limit before you reserve.`,
    }
  }
  return {
    ageYears: age,
    level: 'ok',
    message: `Inside every published age limit (10–12 years, 2026 readings).`,
  }
}
