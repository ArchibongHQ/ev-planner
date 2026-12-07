import { useMemo, useState } from 'react'
import { blendedCostPerKm, costPerKmTable } from '../engine/charging'
import { computeLandedCost } from '../engine/landedCost'
import { computeTco } from '../engine/money'
import { buyVerdict, type ChargingLife, type EvModel } from '../engine/selection'
import { fmtNgn, fmtNgnM } from '../lib/format'

export interface MoneyTabProps {
  models: EvModel[]
  selectedModelId: string | null
  monthlyKm: number
  chargingLife: ChargingLife
}

export default function MoneyTab({ models, selectedModelId, monthlyKm, chargingLife }: MoneyTabProps) {
  const model = models.find((m) => m.id === selectedModelId) ?? models.find((m) => m.id === 'xpeng-g6-685')!
  const [replacementPriceNgn, setReplacementPriceNgn] = useState(40000000)
  const [publicDcSharePct, setPublicDcSharePct] = useState(10)
  const [resaleRetentionPct, setResaleRetentionPct] = useState(50)
  const [wallboxNgn, setWallboxNgn] = useState(850000)

  // No verified China price means no landed cost — never another car's price.
  const hasChinaPrice = model.chinaPriceUsd !== null
  const landed = useMemo(
    () => (hasChinaPrice ? computeLandedCost({ purchaseUsd: model.chinaPriceUsd! }) : null),
    [model, hasChinaPrice],
  )
  const scenarioA = landed?.scenarios[0] ?? null
  const scenarioB = landed?.scenarios[1] ?? null
  const petrolPerKm = costPerKmTable().find((r) => r.source.startsWith('Petrol'))!.nairaPerKm
  const evPerKm = useMemo(() => {
      if (chargingLife === 'solar-home') return blendedCostPerKm({ solar: 0.8, grid: 0.2, publicAc: 0, publicDc: 0 })
      if (chargingLife === 'grid-home') return blendedCostPerKm({ solar: 0, grid: 1, publicAc: 0, publicDc: 0 })
      return blendedCostPerKm({ solar: 0, grid: 0, publicAc: 0.3, publicDc: 0.7 })
    }, [chargingLife])

  // Official support is any dealer string that names an official channel —
  // "Official — Loxea / CFAO" and "BYD official network (Loxea / CFAO) …"
  // both count. "no official network" must not count as official.
  const supportLower = model.dealerSupportNigeria.toLowerCase()
  const hasLocalService = supportLower.includes('official') && !supportLower.includes('no official')
  const verdict = buyVerdict(chargingLife, publicDcSharePct, hasLocalService)

  const tcoA = useMemo(
    () =>
      scenarioA === null
        ? null
        : computeTco({
        evLandedNgn: scenarioA.landedNgn,
        replacementPriceNgn,
        monthlyKm,
        evCostPerKmNgn: evPerKm,
        petrolCostPerKmNgn: petrolPerKm,
        evInsurancePerYearNgn: Math.round(scenarioA.landedNgn * 0.05),
        petrolInsurancePerYearNgn: Math.round(replacementPriceNgn * 0.03),
        wallboxNgn,
        evMaintenancePerYearNgn: 300000,
        petrolMaintenancePerYearNgn: 600000,
        years: 5,
        resaleRetention: resaleRetentionPct / 100,
      }),
    [scenarioA, replacementPriceNgn, monthlyKm, evPerKm, petrolPerKm, wallboxNgn, resaleRetentionPct],
  )
  const tcoB = useMemo(
    () =>
      scenarioB === null
        ? null
        : computeTco({
        evLandedNgn: scenarioB.landedNgn,
        replacementPriceNgn,
        monthlyKm,
        evCostPerKmNgn: evPerKm,
        petrolCostPerKmNgn: petrolPerKm,
        evInsurancePerYearNgn: Math.round(scenarioB.landedNgn * 0.05),
        petrolInsurancePerYearNgn: Math.round(replacementPriceNgn * 0.03),
        wallboxNgn,
        evMaintenancePerYearNgn: 300000,
        petrolMaintenancePerYearNgn: 600000,
        years: 5,
        resaleRetention: resaleRetentionPct / 100,
      }),
    [scenarioB, replacementPriceNgn, monthlyKm, evPerKm, petrolPerKm, wallboxNgn, resaleRetentionPct],
  )

  const verdictStyle =
  verdict.verdict === 'dont-buy-yet'
  ? 'border-red-400 bg-red-50 dark:border-red-500/40 dark:bg-red-950/40'
  : verdict.verdict === 'caution'
  ? 'border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-950/40'
  : 'border-accent/30 bg-accent-soft '

  return (
    <div className="space-y-4">
      <div className={`rounded-xl border p-4 ${verdictStyle}`}>
        <h2 className="text-lg font-bold">{verdict.headline}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {verdict.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
        </ul>
        <p className="mt-2 text-xs">
          Charging life: {chargingLife === 'solar-home' ? 'Solar at home' : chargingLife === 'grid-home' ? 'Grid at home' : chargingLife === 'public-only' ? 'Public only' : 'None yet'} · Public DC share: {publicDcSharePct}% · EV running cost: {fmtNgn(evPerKm)}/km vs petrol {fmtNgn(petrolPerKm)}/km.
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border border-line bg-card p-4 sm:grid-cols-3 ">
        <label htmlFor="replacement-price" className="block text-sm">
          <span className="font-medium">Replacement petrol car (₦)</span>
          <input id="replacement-price" type="number" className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 " value={replacementPriceNgn} onChange={(e) => setReplacementPriceNgn(Number(e.target.value))} />
            <span className="text-xs text-muted">The car you would otherwise buy — not a paid-off old car.</span>
          </label>
          <label htmlFor="wallbox-price" className="block text-sm">
            <span className="font-medium">Wallbox + install (₦)</span>
            <input id="wallbox-price" type="number" className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 " value={wallboxNgn} onChange={(e) => setWallboxNgn(Number(e.target.value))} />
              <span className="text-xs text-muted">Nigeria range ₦550,000–₦2,220,000 for 7 kW.</span>
            </label>
            <label htmlFor="resale-retention" className="block text-sm">
              <span className="font-medium">Resale after 5 years: {resaleRetentionPct}% retained</span>
              <input id="resale-retention" type="range" min={30} max={70} step={5} value={resaleRetentionPct} onChange={(e) => setResaleRetentionPct(Number(e.target.value))} className="mt-1 min-h-11 w-full" />
                <span className="text-xs text-muted">Assumption — no Nigerian used-EV price series exists. Sensitivity: 40 / 50 / 60%.</span>
              </label>
              <label htmlFor="public-dc-share" className="block text-sm">
                <span className="font-medium">Public DC share of charging: {publicDcSharePct}%</span>
                <input id="public-dc-share" type="range" min={0} max={100} step={5} value={publicDcSharePct} onChange={(e) => setPublicDcSharePct(Number(e.target.value))} className="mt-1 min-h-11 w-full" />
                  <span className="text-xs text-muted">At 70%+ public DC with public-only charging, the verdict is “Don’t buy (yet)”.</span>
                </label>
              </div>

              {hasChinaPrice && scenarioA !== null && scenarioB !== null && tcoA !== null && tcoB !== null ? (
                <>
              <div className="grid gap-3 lg:grid-cols-2">
                {[
                    { label: 'Scenario A — no IDEC', tco: tcoA, landed: scenarioA.landedNgn },
                    { label: 'Scenario B — with IDEC', tco: tcoB, landed: scenarioB.landedNgn },
                  ].map(({ label, tco, landed: landedNgn }) => (
                      <article key={label} className="rounded-xl border border-line bg-card p-4 ">
                      <h3 className="font-semibold">{label}</h3>
                      <p className="text-sm text-muted">Landed {fmtNgnM(landedNgn)} · {model.brand} {model.model}</p>
                      <dl className="mt-3 space-y-1 text-sm">
                      <div className="flex justify-between"><dt>Incremental outlay vs replacement</dt><dd className="font-semibold">{fmtNgn(tco.incrementalOutlayNgn)}</dd></div>
                  <div className="flex justify-between"><dt>Fuel saving / year</dt><dd className="font-semibold">{fmtNgn(tco.annualFuelSavingNgn)}</dd></div>
              <div className="flex justify-between"><dt>Net saving / year (after insurance + maintenance)</dt><dd className="font-semibold">{fmtNgn(tco.annualNetSavingNgn)}</dd></div>
          <div className="flex justify-between"><dt>Payback vs replacement</dt><dd className="font-semibold">{tco.paybackYears === null ? 'Never — no net saving' : tco.paybackYears < 0 ? 'Immediate — EV is cheaper upfront' : `${tco.paybackYears.toFixed(1)} years`}</dd></div>
      <div className="flex justify-between"><dt>5-year total, EV</dt><dd className="font-semibold">{fmtNgnM(tco.fiveYearEvTotalNgn)}</dd></div>
  <div className="flex justify-between"><dt>5-year total, petrol</dt><dd className="font-semibold">{fmtNgnM(tco.fiveYearPetrolTotalNgn)}</dd></div>
<div className="flex justify-between"><dt>5-year saving</dt><dd className="font-semibold">{fmtNgn(tco.fiveYearSavingNgn)}</dd></div>
<div className="flex justify-between"><dt>Range after 5 years (2.3%/yr degradation)</dt><dd className="font-semibold">{(tco.rangeAfterYearsPct * 100).toFixed(0)}% of new</dd></div>
</dl>
</article>
))}
</div>

<div className="rounded-xl border border-line bg-card p-4 text-sm ">
  <h3 className="font-semibold">Read this before the payback number</h3>
  <ul className="mt-2 list-disc space-y-1 pl-5 text-secondary ">
    <li>Fuel saving of ~₦1.12m/yr on solar never repays a ₦36–48m outlay vs a <em>paid-off</em> old car (32–43 years). The case only works vs a replacement car you would buy anyway.</li>
    <li>Comprehensive insurance at the 5% floor (~{fmtNgnM(scenarioB.landedNgn * 0.05)}/yr on the Scenario B car) dwarfs the fuel saving if you insure comprehensively. Third-party-only is ₦15,000/yr — but leaves a {fmtNgnM(scenarioB.landedNgn)} asset uninsured.</li>
    <li>The IDEC is the difference between winning and losing on total cost: compare the two scenarios above, not one of them.</li>
    <li>Petrol insurance at 3% of value and maintenance at ₦300,000/yr (EV) / ₦600,000/yr (petrol) are planning assumptions, not sourced figures — replace them with a real quote when you have one.</li>
    <li>No single "payback in X years" number is shown without this table behind it.</li>
  </ul>
</div>

<div className="rounded-xl border border-line bg-card p-4 text-sm ">
  <h3 className="font-semibold">What this leaves out</h3>
  <p className="mt-1 text-secondary ">
    Terminal and agent fees beyond the landed-cost lines, port demurrage, comprehensive insurance
    above the 5% floor, wallbox replacement, financing interest, and resale — the resale figure is a
    user-entered sensitivity, not a forecast. The payback number only means something with the table
    above it.
  </p>
</div>
</>
) : (
  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/40 dark:bg-amber-950/40">
    <h3 className="font-semibold">No China price published for this car</h3>
    <p className="mt-1 text-sm">
      TCO cannot be computed without a verified China price — the planner never substitutes another
      car's price. Enter your own purchase price in the Landed cost tab to model it, or pick a car
      with a verified China price.
    </p>
  </div>
)}
</div>
)
}
