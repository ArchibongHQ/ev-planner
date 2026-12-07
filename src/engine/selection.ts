/**
 * Selection engine — pure functions, no UI imports.
 *
 * Rules (approved plan §1.5, §2, §4):
 * - One row per model year + trim + battery; never model name alone.
 * - Powertrains are never ranked together: a BEV shortlist contains BEVs
 *   only. EREV / PHEV / HEV rows are a separate filter.
 * - Range cycles are never mixed: CLTC, WLTP and the labelled
 *   "Nigeria planning range" are separate figures.
 * - Ground clearance is a sourced range (min–max), never a false single
 *   figure. Clearance sources disagree (e.g. one model is quoted at
 *   150 mm and at 175 mm); the planner shows the range.
 */

export type Powertrain = 'BEV' | 'PHEV' | 'EREV' | 'HEV'
export type Confidence = 'verified' | 'single-source' | 'estimated' | 'not-verified'

export interface EvModel {
  id: string
  brand: string
  model: string
  modelYearFrom: number
  modelYearTo: number | null
  trim: string
  bodyType: string
  seats: number
  powertrain: Powertrain
  drive: string
  batteryGrossKwh: number
  batteryUsableKwh: number | null
  batteryChemistry: string
  batteryWarranty: string
  voltageClass: string
  heatPump: boolean | null
  rangeKm: number
  rangeCycle: 'CLTC' | 'WLTP' | 'EPA'
  rangeWltpEstKm: number | null
  consumptionKwhPer100Km: number | null
  motorKw: number
  torqueNm: number | null
  accel0To100S: number | null
  topSpeedKmh: number | null
  groundClearanceMinMm: number | null
  groundClearanceMaxMm: number | null
  groundClearanceNote: string
  lengthMm: number
  widthMm: number
  heightMm: number
  wheelbaseMm: number | null
  bootLitres: number | null
  frunkLitres: number | null
  acChargeKw: number | null
  dcChargePeakKw: number | null
  dc10To80Min: number | null
  onBoardChargerKw: number | null
  connectorAcChina: string
  connectorDcChina: string
  connectorAcExport: string
  connectorDcExport: string
  v2lKw: number | null
  englishNative: 'yes' | 'no' | 'partial' | 'export-only'
  englishNote: string
  englishWorkaround: string
  carplayAndroidAuto: string
  appNeedsChineseNumber: boolean
  appTransferRequiredInChina: boolean
  chinaPriceCny: number | null
  chinaPriceUsd: number | null
  chinaPriceSource: string
  chinaPriceDate: string
  nigeriaPriceNgnLow: number | null
  nigeriaPriceNgnHigh: number | null
  nigeriaPriceSource: string
  nigeriaPriceDate: string
  fxUsdNgn: number
  fxDate: string
  nigeriaVerdict: string
  nigeriaFlags: string[]
  euroNcapStars: number | null
  dealerSupportNigeria: string
  sourceUrls: string[]
  lastChecked: string
  confidence: Confidence
  defaultShortlist: boolean
  watchlist: boolean
}

export interface SelectionCriteria {
  budgetNgnMax?: number | null
  minClearanceMm?: number | null
  minNigeriaRangeKm?: number | null
  minSeats?: number | null
  bodyType?: string | null
  /** 'BEV' = BEVs only. 'any' = all powertrains, but BEVs are ranked separately. */
  powertrain?: Powertrain | 'any'
  /** Native English only, or workarounds acceptable. */
  englishNativeOnly?: boolean
  /** Hide the watchlist row unless the buyer asks for it. */
  includeWatchlist?: boolean
  /** Show the full catalogue, not just the default shortlist. */
  showAll?: boolean
}

export interface FilteredModel {
  model: EvModel
  /** Reasons this car is a poor fit for rough Nigerian roads / the brief. */
  flags: string[]
}

/** WLTP estimate from a CLTC figure (WLTP ≈ 0.82 × CLTC, plan §1.5). */
export function wltpFromCltc(cltcKm: number): number {
  return Math.round(cltcKm * 0.82)
}

/**
 * Nigeria planning range — a labelled MODEL, not a measurement. No
 * Nigeria-specific real-world range dataset was found. Mixed-city use is
 * WLTP × 0.85; motorway use is WLTP × 0.72.
 */
export function nigeriaPlanningRange(
  model: EvModel,
  mode: 'mixed' | 'motorway' = 'mixed',
): number {
  const wltp = model.rangeCycle === 'WLTP' ? model.rangeKm : (model.rangeWltpEstKm ?? wltpFromCltc(model.rangeKm))
  return Math.round(wltp * (mode === 'motorway' ? 0.72 : 0.85))
}

/** Clearance as a sourced range, e.g. "160–175 mm (sources disagree)". */
export function clearanceLabel(model: EvModel): string {
  const { groundClearanceMinMm: lo, groundClearanceMaxMm: hi } = model
  if (lo === null || hi === null) return 'Not verified — confirm on the exact car'
  if (lo === hi) return `${lo} mm`
  return `${lo}–${hi} mm (sources disagree)`
}

/** Clearance range on its own, e.g. "160–175 mm" — the card face keeps the
 *  range on one line (whitespace-nowrap) and the qualifier underneath, so the
 *  value never wraps mid-token in the 3-column fact grid (audit E5). */
export function clearanceRange(model: EvModel): string {
  const { groundClearanceMinMm: lo, groundClearanceMaxMm: hi } = model
  if (lo === null || hi === null) return 'Not verified'
  if (lo === hi) return `${lo} mm`
  return `${lo}–${hi} mm`
}

/** True when the sources disagree on this car's clearance. */
export function clearanceDisagrees(model: EvModel): boolean {
  const { groundClearanceMinMm: lo, groundClearanceMaxMm: hi } = model
  return lo !== null && hi !== null && lo !== hi
}

/** Cheapest Nigeria guide price, or the China price converted at the stated FX. */
export function entryPriceNgn(model: EvModel): number | null {
  if (model.nigeriaPriceNgnLow !== null) return model.nigeriaPriceNgnLow
  if (model.chinaPriceUsd !== null) return Math.round(model.chinaPriceUsd * model.fxUsdNgn)
  if (model.chinaPriceCny !== null) return Math.round((model.chinaPriceCny / 6.66) * model.fxUsdNgn)
  return null
}

function roadFlags(model: EvModel, minClearanceMm?: number | null): string[] {
  const flags: string[] = [...model.nigeriaFlags]
  if (minClearanceMm !== undefined && minClearanceMm !== null) {
    const hi = model.groundClearanceMaxMm
    if (hi !== null && hi < minClearanceMm) {
      flags.push(`Low clearance — max quoted ${hi} mm is below your ${minClearanceMm} mm minimum`)
    } else if (model.groundClearanceMinMm === null) {
      flags.push('Clearance not verified — measure it before buying for rough roads')
    }
  }
  if (model.englishNative === 'no') flags.push('No native English on the China-spec car — confirm on the exact unit')
  return flags
}

export function filterModels(models: EvModel[], criteria: SelectionCriteria): FilteredModel[] {
  const powertrain = criteria.powertrain ?? 'BEV'
  let pool = models.filter((m) => {
    if (!criteria.showAll && !m.defaultShortlist) return false
    if (m.watchlist && !criteria.includeWatchlist) return false
    // Powertrains are never ranked together.
    if (powertrain === 'BEV' && m.powertrain !== 'BEV') return false
    if (powertrain !== 'any' && powertrain !== 'BEV' && m.powertrain !== powertrain) return false
    return true
  })
  if (criteria.englishNativeOnly) {
    pool = pool.filter((m) => m.englishNative === 'yes')
  }
  if (criteria.budgetNgnMax !== undefined && criteria.budgetNgnMax !== null) {
    pool = pool.filter((m) => {
      const price = entryPriceNgn(m)
      return price !== null && price <= criteria.budgetNgnMax!
    })
  }
  if (criteria.minSeats !== undefined && criteria.minSeats !== null) {
    pool = pool.filter((m) => m.seats >= criteria.minSeats!)
  }
  if (criteria.bodyType) {
    pool = pool.filter((m) => m.bodyType === criteria.bodyType)
  }
  if (criteria.minNigeriaRangeKm !== undefined && criteria.minNigeriaRangeKm !== null) {
    pool = pool.filter((m) => nigeriaPlanningRange(m, 'mixed') >= criteria.minNigeriaRangeKm!)
  }
  if (criteria.minClearanceMm !== undefined && criteria.minClearanceMm !== null) {
    // Keep low-clearance cars visible but flagged — never silently drop a
    // car the buyer may still want for city use. The flag does the warning.
    pool = pool.filter((m) => m.groundClearanceMaxMm === null || m.groundClearanceMaxMm >= 120)
  }
  return pool
    .map((m) => ({ model: m, flags: roadFlags(m, criteria.minClearanceMm) }))
    .sort((a, b) => {
      const pa = entryPriceNgn(a.model) ?? Number.POSITIVE_INFINITY
      const pb = entryPriceNgn(b.model) ?? Number.POSITIVE_INFINITY
      return pa - pb
    })
}

export type ChargingLife = 'solar-home' | 'grid-home' | 'public-only' | 'none-yet'

export interface BuyVerdict {
  verdict: 'buy' | 'caution' | 'dont-buy-yet'
  headline: string
  reasons: string[]
}

/**
 * The hard "don't buy (yet)" verdict (approved decision 7). No home
 * charging + reliance on public DC at ₦500/kWh + thin local service =
 * an expensive, inconvenient car. This is a verdict, not a warning.
 */
export function buyVerdict(
  chargingLife: ChargingLife,
  publicDcSharePct: number,
  hasLocalService: boolean,
): BuyVerdict {
  if (chargingLife === 'none-yet') {
    return {
      verdict: 'dont-buy-yet',
      headline: "Don't buy (yet)",
      reasons: [
        'You have no home charging arranged — no solar, no reliable grid, no wallbox.',
        'An EV charged mostly on public DC at ₦500/kWh saves only ~20–28% vs a petrol car.',
        'Sort home charging first, then come back to the car.',
      ],
    }
  }
  if (chargingLife === 'public-only' && publicDcSharePct >= 70) {
    return {
      verdict: 'dont-buy-yet',
      headline: "Don't buy (yet)",
      reasons: [
        `About ${publicDcSharePct}% of your charging would be public DC at ₦500/kWh.`,
        'At that mix the running-cost advantage over petrol almost disappears.',
        'Public charging in Nigeria is Lagos / Abuja only, with no live availability — and most sites are not open 24/7.',
      ],
    }
  }
  if (!hasLocalService) {
    return {
      verdict: 'caution',
      headline: 'Buy with your eyes open',
      reasons: [
        'No verified local service channel for this brand in Nigeria.',
        'Parts come from China, lead time is weeks — order wear items and a diagnostic tablet with the car.',
        'Arrange remote diagnostics support before the car leaves China.',
      ],
    }
  }
  return {
    verdict: 'buy',
    headline: 'Worth buying — if the checks pass',
    reasons: [
      'Home charging is in place, so the running-cost case is real.',
      'Still gated on the checks: VIN history, independent inspection, and master-account transfer before shipping.',
    ],
  }
}
