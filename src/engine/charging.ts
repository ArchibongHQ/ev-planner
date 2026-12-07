/**
 * Charging & solar engine — pure functions, no UI imports.
 *
 * Planning basis (approved plan §1.7): real-world Nigerian consumption is
 * 15–17 kWh/100 km (vs 12.5 kWh/100 km CLTC for the worked-example car).
 * Worst-month sun hours 4.1 h (FCT Abuja, August), yearly average 5.3 h,
 * system loss factor 0.75, charging losses ~10%.
 *
 * Key results the engine must reproduce:
 *   1,000 km/month → ~1.8 kWp of additional PV (worst month).
 *   Cost/km: solar (marginal) ₦0 · solar (levelised) ₦21–29 · Band A
 *   ₦31–36 · public AC ₦45 · NNPC ₦60 · public DC ₦75 · generator ₦78 ·
 *   petrol Corolla ₦93–105 (1,000 km basis, plan §1.7).
 */

export const PLANNING_CONSUMPTION_LOW_KWH_PER_100KM = 15
export const PLANNING_CONSUMPTION_HIGH_KWH_PER_100KM = 17
export const WORST_MONTH_SUN_HOURS = 4.1
export const AVERAGE_SUN_HOURS = 5.3
export const SYSTEM_LOSS_FACTOR = 0.75
export const CHARGING_LOSS = 0.1

/** Wall energy (kWh/month) needed for the driving, incl. charging losses. */
export function monthlyWallKwh(
  monthlyKm: number,
  consumptionKwhPer100Km: number = PLANNING_CONSUMPTION_LOW_KWH_PER_100KM,
): number {
  return (monthlyKm / 100) * consumptionKwhPer100Km * (1 + CHARGING_LOSS)
}

/** PV size (kWp) needed to cover the driving in the given sun hours. */
export function solarKwpForDriving(
  monthlyKm: number,
  consumptionKwhPer100Km: number = PLANNING_CONSUMPTION_LOW_KWH_PER_100KM,
  sunHours: number = WORST_MONTH_SUN_HOURS,
): number {
  return monthlyWallKwh(monthlyKm, consumptionKwhPer100Km) / (sunHours * 30 * SYSTEM_LOSS_FACTOR)
}

/** Low / high PV size for the 15–17 kWh/100 km planning band. */
export function solarKwpBand(
  monthlyKm: number,
  sunHours: number = WORST_MONTH_SUN_HOURS,
): { lowKwp: number; highKwp: number } {
  return {
    lowKwp: solarKwpForDriving(monthlyKm, PLANNING_CONSUMPTION_LOW_KWH_PER_100KM, sunHours),
    highKwp: solarKwpForDriving(monthlyKm, PLANNING_CONSUMPTION_HIGH_KWH_PER_100KM, sunHours),
  }
}

/** AC power the car actually draws: the wallbox rating capped by the car's on-board charger. */
export function effectiveAcKw(wallboxKw: number, onBoardChargerKw: number | null): number {
  if (onBoardChargerKw === null || onBoardChargerKw <= 0) return wallboxKw
  return Math.min(wallboxKw, onBoardChargerKw)
}

/** Hours to charge the battery 0–100% at the effective AC power, incl. losses. */
export function acChargeHours(
  batteryKwh: number,
  wallboxKw: number,
  onBoardChargerKw: number | null,
): number {
  const effective = effectiveAcKw(wallboxKw, onBoardChargerKw)
  if (effective <= 0) return Number.POSITIVE_INFINITY
  return batteryKwh / (effective * (1 - CHARGING_LOSS))
}

/** Hours to charge 10–80% on a public DC charger of the given power. */
export function dcChargeHours10To80(batteryKwh: number, dcKw: number): number {
  if (dcKw <= 0) return Number.POSITIVE_INFINITY
  return (batteryKwh * 0.7) / dcKw
}

export interface CostPerKmRow {
  source: string
  nairaPerKwh: number
  nairaPerKm: number
  nairaPer1000Km: number
  note: string
}

function row(
  source: string,
  nairaPerKwh: number,
  consumption: number,
  note: string,
): CostPerKmRow {
  const perKm = (nairaPerKwh * consumption) / 100
  return { source, nairaPerKwh, nairaPerKm: perKm, nairaPer1000Km: perKm * 1000, note }
}

/**
 * Cost per km for every way of charging the same car, same month.
 * Petrol rows are computed from the fuel price per litre and the
 * comparison car's consumption (default: 30 mpg ≈ 7.84 L/100 km).
 */
export function costPerKmTable(
  consumptionKwhPer100Km: number = PLANNING_CONSUMPTION_LOW_KWH_PER_100KM,
  petrolNairaPerLitre: number = 1190,
  petrolLitresPer100Km: number = 7.84,
): CostPerKmRow[] {
  return [
    row('Solar — marginal (sunk system)', 0, consumptionKwhPer100Km, 'Your solar is already paid for; each extra kWh costs ₦0 at the margin.'),
    row('Solar — levelised (new system)', 165, consumptionKwhPer100Km, 'Midpoint of ~₦140–190/kWh levelised cost. Solar is pre-paid energy, not free energy.'),
    row('Grid — Band A', 209.5, consumptionKwhPer100Km, 'NERC Band A ₦209.50/kWh ex-VAT (₦225.21 incl. 7.5% VAT).'),
    row('Public AC', 300, consumptionKwhPer100Km, 'Qoray AC rate, Lagos.'),
    row('Public DC', 500, consumptionKwhPer100Km, 'Qoray DC rate, Lagos. The most expensive way to run an EV in Nigeria.'),
    row('NNPC smart station, Abuja', 400, consumptionKwhPer100Km, 'Reported ₦400/kWh, 6 points.'),
    row('Generator — petrol (~5 kVA)', 522, consumptionKwhPer100Km, 'PriceRadar 2026: ~₦522/kWh from a 5 kVA petrol generator at 60% load. Worse than public DC — charging off the house generator nearly erases the saving vs petrol.'),
    {
      source: 'Petrol — comparison car (30 mpg)',
      nairaPerKwh: 0,
      nairaPerKm: (petrolNairaPerLitre * petrolLitresPer100Km) / 100,
      nairaPer1000Km: petrolNairaPerLitre * petrolLitresPer100Km * 10,
      note: `At ₦${petrolNairaPerLitre.toLocaleString('en-NG')}/L and ${petrolLitresPer100Km} L/100 km.`,
    },
  ]
}

/** Normalise a charging mix so the shares sum to 1. A mix that adds to 120%
 *  (or 80%) blends the same as its normalised form; an empty mix blends to 0. */
export function normaliseMix(mix: {
  solar: number
  grid: number
  publicAc: number
  publicDc: number
}): { solar: number; grid: number; publicAc: number; publicDc: number } {
  const total = mix.solar + mix.grid + mix.publicAc + mix.publicDc
  if (total <= 0) return { solar: 0, grid: 0, publicAc: 0, publicDc: 0 }
  return {
    solar: mix.solar / total,
    grid: mix.grid / total,
    publicAc: mix.publicAc / total,
    publicDc: mix.publicDc / total,
  }
}

/** Blended cost per km for a charging mix. Shares are normalised to sum to 1
 *  inside, so the blend is exact whatever the sliders add to. */
export function blendedCostPerKm(
  mix: { solar: number; grid: number; publicAc: number; publicDc: number },
  consumptionKwhPer100Km: number = PLANNING_CONSUMPTION_LOW_KWH_PER_100KM,
): number {
  const table = costPerKmTable(consumptionKwhPer100Km)
  const bySource = new Map(table.map((r) => [r.source, r.nairaPerKm]))
  const s = normaliseMix(mix)
  return (
    s.solar * (bySource.get('Solar — marginal (sunk system)') ?? 0) +
    s.grid * (bySource.get('Grid — Band A') ?? 0) +
    s.publicAc * (bySource.get('Public AC') ?? 0) +
    s.publicDc * (bySource.get('Public DC') ?? 0)
  )
}
