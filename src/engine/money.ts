/**
 * Money engine — total cost of ownership vs the REPLACEMENT car.
 * Pure functions, no UI imports.
 *
 * Honesty rule (approved plan §1.7): payback is computed against the
 * replacement car the buyer would otherwise buy — never against a
 * paid-off old car alone. Fuel saving of ~₦1.12m/yr on solar never repays
 * a ₦36–48m outlay vs a paid-off car (32–43 years). No single
 * "payback in X years" figure is shown without the scenario table.
 */

export interface TcoInput {
  /** Landed on-the-road cost of the EV in NGN. */
  evLandedNgn: number
  /** Price of the replacement petrol car in NGN. */
  replacementPriceNgn: number
  /** What the buyer could sell / trade the old car for, if any. */
  tradeInNgn?: number
  /** km driven per month. */
  monthlyKm: number
  /** EV cost per km in NGN (blended charging mix). */
  evCostPerKmNgn: number
  /** Replacement petrol car cost per km in NGN. */
  petrolCostPerKmNgn: number
  /** Comprehensive insurance per year, NGN (5% of value floor). */
  evInsurancePerYearNgn: number
  /** Insurance per year for the replacement car, NGN. */
  petrolInsurancePerYearNgn: number
  /** One-off wallbox + install, NGN. */
  wallboxNgn: number
  /** EV tyres / maintenance per year, NGN. */
  evMaintenancePerYearNgn: number
  /** Petrol car maintenance per year, NGN. */
  petrolMaintenancePerYearNgn: number
  /** Years modelled. Default 5. */
  years?: number
  /** Battery degradation per year as a fraction (default 0.023). */
  degradationPerYear?: number
  /** Share of value retained at resale after the modelled years (0–1). */
  resaleRetention?: number
}

export interface TcoResult {
  incrementalOutlayNgn: number
  annualFuelSavingNgn: number
  annualNetSavingNgn: number
  /** Payback in years vs the replacement car; Infinity means never. */
  paybackYears: number | null
  fiveYearEvTotalNgn: number
  fiveYearPetrolTotalNgn: number
  fiveYearSavingNgn: number
  /** Effective EV range after degradation, as a share of new. */
  rangeAfterYearsPct: number
  rows: { label: string; evNgn: number; petrolNgn: number }[]
}

export function computeTco(input: TcoInput): TcoResult {
  const years = input.years ?? 5
  const tradeIn = input.tradeInNgn ?? 0
  const incremental = input.evLandedNgn + input.wallboxNgn - input.replacementPriceNgn - tradeIn
  const annualKm = input.monthlyKm * 12
  const annualFuelSaving = (input.petrolCostPerKmNgn - input.evCostPerKmNgn) * annualKm
  const annualInsuranceExtra = input.evInsurancePerYearNgn - input.petrolInsurancePerYearNgn
  const annualMaintenanceExtra = input.evMaintenancePerYearNgn - input.petrolMaintenancePerYearNgn
  const annualNetSaving = annualFuelSaving - annualInsuranceExtra - annualMaintenanceExtra
  const paybackYears = annualNetSaving > 0 ? incremental / annualNetSaving : null

  const evRunning = (input.evCostPerKmNgn * annualKm + input.evInsurancePerYearNgn + input.evMaintenancePerYearNgn) * years
  const petrolRunning = (input.petrolCostPerKmNgn * annualKm + input.petrolInsurancePerYearNgn + input.petrolMaintenancePerYearNgn) * years
  const resale = input.resaleRetention !== undefined ? input.resaleRetention * input.evLandedNgn : 0
  const petrolResale = input.resaleRetention !== undefined ? input.resaleRetention * input.replacementPriceNgn : 0
  const evTotal = input.evLandedNgn + input.wallboxNgn + evRunning - resale
  const petrolTotal = input.replacementPriceNgn + petrolRunning - petrolResale

  const degradation = input.degradationPerYear ?? 0.023
  const rangeAfter = Math.pow(1 - degradation, years)

  return {
    incrementalOutlayNgn: incremental,
    annualFuelSavingNgn: annualFuelSaving,
    annualNetSavingNgn: annualNetSaving,
    paybackYears,
    fiveYearEvTotalNgn: evTotal,
    fiveYearPetrolTotalNgn: petrolTotal,
    fiveYearSavingNgn: petrolTotal - evTotal,
    rangeAfterYearsPct: rangeAfter,
    rows: [
      { label: 'Purchase (landed, EV) / price (petrol)', evNgn: input.evLandedNgn, petrolNgn: input.replacementPriceNgn },
      { label: 'Wallbox + install (one-off)', evNgn: input.wallboxNgn, petrolNgn: 0 },
      { label: `Running costs, ${years} years (fuel/charging + insurance + maintenance)`, evNgn: evRunning, petrolNgn: petrolRunning },
      { label: `Resale after ${years} years (assumption)`, evNgn: -resale, petrolNgn: -petrolResale },
    ],
  }
}

/** State-of-health band for a used EV (plan §1.5). */
export function sohBand(sohPct: number): string {
  if (sohPct > 90) return 'Strong — above 90%'
  if (sohPct >= 85) return 'Fine — 85–90%'
  if (sohPct >= 80) return 'Ask questions — 80–85%'
  return 'Walk away or renegotiate hard — below 80%'
}
