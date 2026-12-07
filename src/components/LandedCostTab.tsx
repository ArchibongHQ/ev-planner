import { useMemo, useState } from 'react'
import { computeLandedCost, type LandedCostInput } from '../engine/landedCost'
import type { EvModel } from '../engine/selection'
import { fmtNgn, fmtNgnM, fmtUsd } from '../lib/format'

export interface LandedCostTabProps {
  models: EvModel[]
  selectedModelId: string | null
  onSelectModel: (id: string) => void
}

export default function LandedCostTab({ models, selectedModelId, onSelectModel }: LandedCostTabProps) {
  const model = models.find((m) => m.id === selectedModelId) ?? models.find((m) => m.id === 'xpeng-g6-685')!
  const [purchaseUsd, setPurchaseUsd] = useState<number | ''>(model.chinaPriceUsd ?? '')
  const [freightUsd, setFreightUsd] = useState(1350)
  const [fx, setFx] = useState(1384.06)

  // No purchase price means no landed cost — the input is empty, never stale.
  const hasPurchasePrice = purchaseUsd !== ''
  const input: LandedCostInput = useMemo(
    () => ({ purchaseUsd: purchaseUsd === '' ? 0 : purchaseUsd, freightUsd, fxUsdNgn: fx }),
    [purchaseUsd, freightUsd, fx],
  )
  const result = useMemo(() => computeLandedCost(input), [input])
  const isG6Example = model.id === 'xpeng-g6-685' && purchaseUsd === 26550 && freightUsd === 1350 && fx === 1384.06

  // Sensitivity, one variable at a time (features G1): only the FX rate
  // moves; purchase price and freight stay fixed. A 30–55-day transit can
  // move the naira materially, so the buyer sees how fragile the total is.
  const sensitivity = useMemo(() => {
    if (!hasPurchasePrice) return null
    return ([0.9, 1, 1.1] as const).map((mult) => {
      const r = computeLandedCost({
        purchaseUsd,
        freightUsd,
        fxUsdNgn: fx * mult,
      })
      return { mult, fx: fx * mult, aNgn: r.scenarios[0].landedNgn, bNgn: r.scenarios[1].landedNgn }
    })
  }, [hasPurchasePrice, purchaseUsd, freightUsd, fx])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-500/40 dark:bg-amber-950/40">
        <strong>Duty is not a settled number.</strong> Four readings are in circulation in public sources
        (4 Dec 2026). The newest, Scenario D (Fenix Telematics, rates checked 8 Nov 2026), states that
        fully electric cars pay no duty, levy, green tax or VAT — which directly conflicts with Scenario
        A. This calculator always shows all four side by side, with no default highlighted.
          Verify the stack with Nigeria Customs or a licensed clearing agent before committing money — and
        apply for an IDEC <em>before</em> shipping, or the exemption cannot help you.
      </div>

      <h2 className="font-semibold">1. Car and price</h2>
      <div className="grid gap-3 rounded-xl border border-line bg-card p-4 sm:grid-cols-3 ">
        <label htmlFor="landed-car" className="block text-sm">
          <span className="font-medium">Car</span>
          <select id="landed-car"
            className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
            value={model.id}
            onChange={(e) => {
              const m = models.find((x) => x.id === e.target.value)!
              onSelectModel(m.id)
              if (m.chinaPriceUsd !== null) setPurchaseUsd(m.chinaPriceUsd)
              else setPurchaseUsd('')
            }}
          >
          {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.brand} {m.model} {m.trim}
                </option>
              ))}
        </select>
      </label>
      <label htmlFor="purchase-usd" className="block text-sm">
        <span className="font-medium">Purchase price (USD)</span>
        <input id="purchase-usd"
          type="number"
          className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
          value={purchaseUsd}
          onChange={(e) => setPurchaseUsd(e.target.value === '' ? '' : Number(e.target.value))}
      />
        <span className="text-xs text-muted">
          {model.chinaPriceUsd !== null ? `China guidance price: ${fmtUsd(model.chinaPriceUsd)}` : 'No China price published for this car — enter your own purchase price above to model it'}
        </span>
      </label>
      <label htmlFor="fx-rate" className="block text-sm">
        <span className="font-medium">FX (₦ per $)</span>
        <input id="fx-rate"
          type="number"
          step="0.01"
          className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
          value={fx}
          onChange={(e) => setFx(Number(e.target.value))}
      />
        <span className="text-xs text-muted">Official ₦1,384.06, 3 Dec 2026. Slide it to stress-test the total.</span>
      </label>
    </div>

    {hasPurchasePrice ? (
      <>
    <h2 className="font-semibold">2. Freight and insurance</h2>
    <div className="rounded-xl border border-line bg-card p-4 ">
      <label htmlFor="freight-usd" className="block text-sm font-medium">
        Freight (USD): {fmtUsd(freightUsd)}
        <input id="freight-usd"
          type="range"
          min={1100}
          max={6800}
          step={50}
          value={freightUsd}
          onChange={(e) => setFreightUsd(Number(e.target.value))}
        className="mt-1 min-h-11 w-full"
      />
      </label>
      <p className="text-xs text-muted">RoRo $1,100–1,600 · 20 ft container $2,300–3,900 · 40 ft container $3,800–6,800 · 28–45 days at sea.</p>
      <dl className="mt-3 space-y-1 text-sm">
      <div className="flex justify-between"><dt>Purchase + China-side fees ($895) + freight + insurance ($150)</dt><dd className="font-semibold">CIF {fmtUsd(result.cifUsd)} ({fmtNgn(result.cifNgn)})</dd></div>
  <div className="flex justify-between"><dt>Terminal + agent + Form M + registration + VIN report</dt><dd className="font-semibold">{fmtUsd(result.postCifUsd)}</dd></div>
</dl>
{isG6Example && (
    <p className="mt-2 rounded-lg bg-accent-soft p-2 text-xs text-accent-text ">
      This is the plan's worked example — 2025 XPeng G6 625 Max, guidance price ¥176,800 = $26,550.
        The engine reproduces it exactly: A $41,002 ≈ ₦56.75m · B $31,989 ≈ ₦44.27m.
    </p>
  )}
</div>

<h2 className="font-semibold">3. Duty scenarios — all four, no default highlighted</h2>
<div className="grid gap-3 lg:grid-cols-2">
  {result.scenarios.map((s) => (
        <article key={s.id} className="rounded-xl border border-line bg-card p-4 ">
        <h3 className="font-semibold">
          Scenario {s.id} — {s.name}
        </h3>
        <p key={s.landedNgn} className="value-flash mt-1 text-[28px] font-semibold leading-none tabular-nums text-accent-text">{fmtNgnM(s.landedNgn)}</p>
        <p className="text-sm text-muted">{fmtUsd(s.landedUsd)} · customs {fmtUsd(s.customsTotalUsd)} ({(s.customsShareOfCif * 100).toFixed(1)}% of CIF)</p>
        <dl className="mt-3 space-y-1 text-sm">
        {s.customsLines.map((l) => (
              <div key={l.label} className="flex justify-between gap-2">
                <dt className="text-muted">{l.label} <span className="text-xs">({l.basis})</span></dt>
              <dd className="font-medium">{fmtUsd(l.amountUsd)}</dd>
          </div>
        ))}
  </dl>
  <p className="mt-3 text-xs text-muted">{s.warning}</p>
</article>
))}
</div>

{sensitivity !== null && (
  <div className="rounded-xl border border-line bg-card p-4 ">
    <h2 className="font-semibold">4. Sensitivity — what a 10% naira move does</h2>
    <table className="mt-3 w-full text-sm">
      <thead>
        <tr className="border-b text-left text-muted">
          <th className="py-1">FX (₦ per $)</th>
          <th className="py-1 text-right">Scenario A landed</th>
          <th className="py-1 text-right">Scenario B landed</th>
        </tr>
      </thead>
      <tbody>
        {sensitivity.map((row) => (
          <tr key={row.mult} className="border-b border-line last:border-0">
            <td className="py-1.5">
              ₦{row.fx.toLocaleString('en-NG', { maximumFractionDigits: 2 })}/$
              {row.mult === 1 ? ' — current' : row.mult < 1 ? ' — naira 10% stronger' : ' — naira 10% weaker'}
            </td>
            <td className="py-1.5 text-right font-medium">{fmtNgnM(row.aNgn)}</td>
            <td className="py-1.5 text-right font-medium">{fmtNgnM(row.bNgn)}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p className="mt-2 text-xs text-muted">
      One variable at a time: only the FX rate moves; purchase price and freight stay fixed.
      A 30–55-day transit can move the naira materially — the landed total is fragile to it.
    </p>
  </div>
)}

<div className="rounded-xl border border-accent/30 bg-accent-soft p-4 ">
  <h3 className="font-semibold text-ink ">The IDEC swing</h3>
  <p className="mt-1 text-sm">
    Scenario B saves <strong>{fmtUsd(result.idecSavingUsd)} ({fmtNgnM(result.idecSavingNgn)})</strong> vs
    Scenario A — the biggest single number in the whole import, bigger than freight, bigger than the
    agent. Scenario B as a range (surcharge / ETLS / CISS also waived — unconfirmed):{' '}
    <strong>{fmtUsd(result.scenarioBLowUsd)} ({fmtNgnM(result.scenarioBLowNgn)})</strong> to{' '}
    <strong>{fmtUsd(result.scenarios[1].landedUsd)} ({fmtNgnM(result.scenarios[1].landedNgn)})</strong>.
  </p>
  <p className="mt-2 text-xs text-accent-text ">
    Landed, on the road — excluding comprehensive insurance, wallbox, PPI and VehCAP / SONCAP fees
    (unpriced — see gaps), Lagos–Abuja haulage, and any Customs revaluation above the declared CIF.
      FX at ₦{fx.toLocaleString('en-NG')}/$ ({result.fxDate}).
  </p>
</div>
</>
) : (
<div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-500/40 dark:bg-amber-950/40">
  <h3 className="font-semibold">No China price published for this car</h3>
  <p className="mt-1">
    The purchase price above is empty — enter your own price to model the landed cost. The planner
    never substitutes another car's price.
  </p>
</div>
)}

<div className="rounded-xl border border-line bg-card p-4 text-sm ">
  <h3 className="font-semibold">Dealer comparison</h3>
  {model.nigeriaPriceNgnLow !== null ? (
      <p className="mt-1">
        Nigeria guide price for this car: <strong>{fmtNgnM(model.nigeriaPriceNgnLow)} – {fmtNgnM(model.nigeriaPriceNgnHigh ?? model.nigeriaPriceNgnLow)}</strong>{' '}
        ({model.nigeriaPriceSource} · {model.nigeriaPriceDate}). Compare that range with the landed
        costs above — never a single dealer figure.
      </p>
    ) : (
      <p className="mt-1">
        No Nigeria dealer price is published for this car — the landed cost above is the number to plan
        on. {model.nigeriaPriceSource}
      </p>
    )}
</div>
</div>
)
}
