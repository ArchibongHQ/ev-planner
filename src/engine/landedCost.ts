/**
 * Landed-cost engine — pure functions, no UI imports.
 *
 * Method (approved plan §1.6): purchase price + China-side fees + freight +
 * insurance = CIF. Customs and tax are computed per duty scenario, then
 * port / clearing / registration are added. Duty is NEVER a single number:
 * four scenarios are always returned side by side, with no default
 * highlighted. Scenario D is the newest reading (Fenix Telematics, rates
 * checked 8 Nov 2026): fully electric cars pay no duty, levy, green tax or
 * VAT — ETLS + CISS only. It conflicts with Scenario A; the planner shows
 * the conflict, it does not resolve it. Figures are rounded to the nearest
 * US dollar; naira figures use the stated FX rate and date.
 *
 * Worked example the engine must reproduce (plan §1.6, 2025 XPeng G6
 * 625 Max, guidance price ¥176,800 = $26,550):
 *   CIF $28,945 · Scenario A $41,002 ≈ ₦56.75m · Scenario B $31,989 ≈
 *   ₦44.27m · Scenario D $29,963 ≈ ₦41.47m · IDEC swing $9,013 ≈ ₦12.47m,
 *   at FX ₦1,384.06/$ (3 Dec 2026).
 */

export interface LandedCostInput {
  /** Purchase price in USD (guidance price is used where no sale price is published). */
  purchaseUsd: number
  /** China-side fees in USD: inspection + export handling + service + bank. Default 895. */
  chinaSideUsd?: number
  /** Ocean freight in USD. Default 1350 (RoRo Shenzhen → Tin Can, midpoint). */
  freightUsd?: number
  /** Marine insurance in USD. Default 150 (~0.6% of purchase, assumption). */
  insuranceUsd?: number
  /** Terminal charges in NGN. Default 350000. */
  terminalNgn?: number
  /** Clearing agent fee in NGN. Default 300000. */
  agentNgn?: number
  /** e-Form M fee in NGN. Default 75000. */
  formMNgn?: number
  /** Registration in NGN. Default 70000. */
  registrationNgn?: number
  /** VIN history report in USD. Default 24. */
  vinReportUsd?: number
  /** NGN per USD. Default 1384.06 (official, 3 Dec 2026). */
  fxUsdNgn?: number
  /** Date the FX rate was taken. */
  fxDate?: string
}

export interface CostLine {
  label: string
  basis: string
  amountUsd: number
}

export interface ScenarioResult {
  /** 'A' = no IDEC, 'B' = with IDEC, 'C' = older EV24-style stack, 'D' = Fenix exemption reading. */
  id: 'A' | 'B' | 'C' | 'D'
  name: string
  /** Short warning shown with the scenario; empty string means no warning. */
  warning: string
  customsLines: CostLine[]
  customsTotalUsd: number
  /** Customs total as a share of CIF, for display (e.g. 0.396). */
  customsShareOfCif: number
  landedUsd: number
  landedNgn: number
}

export interface LandedCostResult {
  cifUsd: number
  cifNgn: number
  fobUsd: number
  scenarios: ScenarioResult[]
  /** Scenario B low end: surcharge / ETLS / CISS also waived (unconfirmed). */
  scenarioBLowUsd: number
  scenarioBLowNgn: number
  /** IDEC saving: Scenario A landed minus Scenario B landed. */
  idecSavingUsd: number
  idecSavingNgn: number
  fxUsdNgn: number
  fxDate: string
  /** Costs after CIF that are the same in every scenario, in USD. */
  postCifUsd: number
}

export const DEFAULT_FX_USD_NGN = 1384.06
export const DEFAULT_FX_DATE = '2026-12-03'

const roundUsd = (v: number): number => Math.round(v)

export function computeLandedCost(input: LandedCostInput): LandedCostResult {
  const purchase = input.purchaseUsd
  const chinaSide = input.chinaSideUsd ?? 895
  const freight = input.freightUsd ?? 1350
  const insurance = input.insuranceUsd ?? 150
  const fx = input.fxUsdNgn ?? DEFAULT_FX_USD_NGN
  const fxDate = input.fxDate ?? DEFAULT_FX_DATE

  const fob = purchase + chinaSide
  const cif = roundUsd(purchase + chinaSide + freight + insurance)

  const terminalUsd = roundUsd((input.terminalNgn ?? 350000) / fx)
  const agentUsd = roundUsd((input.agentNgn ?? 300000) / fx)
  const formMUsd = roundUsd((input.formMNgn ?? 75000) / fx)
  const registrationUsd = roundUsd((input.registrationNgn ?? 70000) / fx)
  const vinUsd = input.vinReportUsd ?? 24
  const postCif = terminalUsd + agentUsd + formMUsd + registrationUsd + vinUsd

  const etls = roundUsd(cif * 0.005)
  const ciss = roundUsd(fob * 0.01)

  // Scenario A — no IDEC (IPAS stack): 20% duty, 0% NAC levy (EVs from
  // 1 Jul 2026), 7% surcharge on CIF + duty, 0.5% ETLS, 1% CISS, 7.5% VAT
  // on CIF + duties above. Total ≈ 39.6% of CIF.
  const dutyA = roundUsd(cif * 0.2)
  const surchargeA = roundUsd((cif + dutyA) * 0.07)
  const vatBaseA = cif + dutyA + 0 + surchargeA + etls + ciss
  const vatA = roundUsd(vatBaseA * 0.075)
  const customsA = dutyA + 0 + surchargeA + etls + ciss + vatA

  // Scenario B — with IDEC (Federal Ministry of Finance certificate):
  // 0% duty + 0% VAT. Whether surcharge / ETLS / CISS still apply is
  // UNCONFIRMED — the engine keeps them in, and reports the low end
  // (all waived) separately as scenarioBLowUsd.
  const surchargeB = roundUsd(cif * 0.07)
  const customsB = 0 + 0 + surchargeB + etls + ciss + 0
  const customsBLow = 0

  // Scenario C — older EV24-style stack (stale on the levy, shown for
  // comparison only): duty 15% (midpoint of the quoted 10–20%), NAC levy
  // 15%, 7% surcharge on CIF + duty, 0.5% ETLS, 1% CISS, 0% VAT.
  const dutyC = roundUsd(cif * 0.15)
  const nacC = roundUsd(cif * 0.15)
  const surchargeC = roundUsd((cif + dutyC) * 0.07)
  const customsC = dutyC + nacC + surchargeC + etls + ciss + 0

  // Scenario D — Fenix Telematics exemption reading (rates checked 8 Nov
  // 2026): fully electric cars pay no duty, levy, green tax or VAT — ETLS
  // 0.5% + CISS 1% only. This directly contradicts Scenario A; the planner
  // shows both and does not pick a winner. Lands just above Scenario B's
  // low end (all charges waived), which is the consistency check.
  const customsD = etls + ciss

  const build = (
    id: 'A' | 'B' | 'C' | 'D',
    name: string,
    warning: string,
    lines: CostLine[],
    customsTotal: number,
  ): ScenarioResult => {
    const landed = cif + customsTotal + postCif
    return {
      id,
      name,
      warning,
      customsLines: lines,
      customsTotalUsd: customsTotal,
      customsShareOfCif: cif === 0 ? 0 : customsTotal / cif,
      landedUsd: landed,
      landedNgn: Math.round(landed * fx),
    }
  }

  const scenarioA = build(
    'A',
    'No IDEC — full stack',
    'Conservative case. Verify the stack with Nigeria Customs or a licensed clearing agent before committing money.',
    [
      { label: 'Import duty 20%', basis: 'CIF', amountUsd: dutyA },
      { label: 'NAC levy', basis: 'CIF — 0% for EVs from 1 Jul 2026', amountUsd: 0 },
      { label: 'Surcharge 7%', basis: 'CIF + duty', amountUsd: surchargeA },
      { label: 'ETLS 0.5%', basis: 'CIF', amountUsd: etls },
      { label: 'CISS 1%', basis: 'FOB', amountUsd: ciss },
      { label: 'VAT 7.5%', basis: 'CIF + duties above', amountUsd: vatA },
    ],
    customsA,
  )
  const scenarioB = build(
    'B',
    'With IDEC — duty + VAT exempt',
    'Requires an Import Duty Exemption Certificate from the Federal Ministry of Finance, applied for BEFORE shipping. Steps, fee and timing are unpublished (one agent claims ≥60 days). Whether surcharge / ETLS / CISS still apply is unconfirmed — see the low end.',
    [
      { label: 'Import duty', basis: 'Exempt with IDEC', amountUsd: 0 },
      { label: 'NAC levy', basis: 'Exempt with IDEC', amountUsd: 0 },
      { label: 'Surcharge 7%', basis: 'CIF — kept in; may be waived', amountUsd: surchargeB },
      { label: 'ETLS 0.5%', basis: 'CIF — kept in; may be waived', amountUsd: etls },
      { label: 'CISS 1%', basis: 'FOB — kept in; may be waived', amountUsd: ciss },
      { label: 'VAT', basis: 'Exempt with IDEC', amountUsd: 0 },
    ],
    customsB,
  )
  const scenarioC = build(
    'C',
    'Older guide stack (comparison only)',
    'Stale on the NAC levy (15% here vs 0% for EVs since 1 Jul 2026). Shown so an older quote can be compared line by line — do not plan on it.',
    [
      { label: 'Import duty 15%', basis: 'CIF — midpoint of quoted 10–20%', amountUsd: dutyC },
      { label: 'NAC levy 15%', basis: 'CIF — stale; EVs are 0% since 1 Jul 2026', amountUsd: nacC },
      { label: 'Surcharge 7%', basis: 'CIF + duty', amountUsd: surchargeC },
      { label: 'ETLS 0.5%', basis: 'CIF', amountUsd: etls },
      { label: 'CISS 1%', basis: 'FOB', amountUsd: ciss },
      { label: 'VAT', basis: '0% in this stack', amountUsd: 0 },
    ],
    customsC,
  )

  const scenarioBLow = cif + customsBLow + postCif

  const scenarioD = build(
    'D',
    'Exemption reading — no duty or VAT at all',
    'Fenix Telematics, rates checked 8 Nov 2026: fully electric cars pay no duty, levy, green tax or VAT (ETLS + processing only). Conflicts with Scenario A — re-check with Customs or a licensed clearing agent before committing money.',
    [
      { label: 'Import duty', basis: 'Exempt — 0% for fully electric cars', amountUsd: 0 },
      { label: 'NAC levy', basis: 'Exempt — 0% for fully electric cars', amountUsd: 0 },
      { label: 'Surcharge', basis: 'None in this reading', amountUsd: 0 },
      { label: 'ETLS 0.5%', basis: 'CIF', amountUsd: etls },
      { label: 'CISS 1%', basis: 'FOB', amountUsd: ciss },
      { label: 'VAT', basis: 'Exempt — 0% for fully electric cars', amountUsd: 0 },
    ],
    customsD,
  )

  return {
    cifUsd: cif,
    cifNgn: Math.round(cif * fx),
    fobUsd: fob,
    scenarios: [scenarioA, scenarioB, scenarioC, scenarioD],
    scenarioBLowUsd: scenarioBLow,
    scenarioBLowNgn: Math.round(scenarioBLow * fx),
    idecSavingUsd: scenarioA.landedUsd - scenarioB.landedUsd,
    idecSavingNgn: scenarioA.landedNgn - scenarioB.landedNgn,
    fxUsdNgn: fx,
    fxDate,
    postCifUsd: postCif,
  }
}

/** The plan's worked example, for the G6 reproduction test. */
export const G6_WORKED_EXAMPLE: LandedCostInput = {
  purchaseUsd: 26550,
  chinaSideUsd: 895,
  freightUsd: 1350,
  insuranceUsd: 150,
  terminalNgn: 350000,
  agentNgn: 300000,
  formMNgn: 75000,
  registrationNgn: 70000,
  vinReportUsd: 24,
  fxUsdNgn: 1384.06,
  fxDate: '2026-12-03',
}
