import { acChargeHours, costPerKmTable, dcChargeHours10To80, effectiveAcKw } from '../engine/charging'
import { clearanceLabel, nigeriaPlanningRange, type EvModel } from '../engine/selection'
import { softwareScore } from '../engine/software'
import { fmtHours, fmtKm, fmtNgn, fmtNgnM } from '../lib/format'
import CarPhoto from './CarPhoto'

export interface CarDetailProps {
  model: EvModel
  onBack: () => void
  onUseInCalculator: () => void
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-1.5 text-sm last:border-0 ">
      <dt className="text-muted">{label}</dt>
    <dd className="text-right font-medium">{value}</dd>
</div>
)
}

export default function CarDetail({ model, onBack, onUseInCalculator }: CarDetailProps) {
  const nigeriaPrice =
  model.nigeriaPriceNgnLow !== null
  ? `${fmtNgnM(model.nigeriaPriceNgnLow)} – ${fmtNgnM(model.nigeriaPriceNgnHigh ?? model.nigeriaPriceNgnLow)}`
  : null
  const chinaNgn =
  model.chinaPriceUsd !== null ? fmtNgnM(model.chinaPriceUsd * model.fxUsdNgn) : null
  const acHours =
  model.acChargeKw !== null ? fmtHours(acChargeHours(model.batteryGrossKwh, 7, model.onBoardChargerKw)) : '—'
  const sw = softwareScore(model)
  // One full charge from the wall, incl. ~10% charging losses, at the
  // table's own rates — Band A and public DC, the two prices that matter.
  const rates = costPerKmTable()
  const bandARate = rates.find((r) => r.source.startsWith('Grid — Band A'))!.nairaPerKwh
  const publicDcRate = rates.find((r) => r.source.startsWith('Public DC'))!.nairaPerKwh
  const wallKwh = model.batteryGrossKwh / 0.9

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="text-sm font-medium text-link hover:underline ">
        ← Back to the shortlist
      </button>
      <CarPhoto model={model} className="h-56 w-full" />
      <div className="flex items-start gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {model.brand} {model.model} {model.trim}
          </h2>
          <p className="text-sm text-muted">
          {model.modelYearFrom}
          {model.modelYearTo ? `–${model.modelYearTo}` : '–present'} · {model.bodyType} · {model.seats} seats ·{' '}
          {model.powertrain} · {model.drive} · {model.voltageClass}
        </p>
        <p className="mt-2">{model.nigeriaVerdict}</p>
        {model.nigeriaFlags.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-amber-800 dark:text-amber-300">
              {model.nigeriaFlags.map((f) => (
                    <li key={f}>Flag: {f}</li>
                  ))}
            </ul>
          )}
        </div>
      </div>

      <section className="rounded-xl border border-line bg-card p-4 ">
        <h3 className="font-semibold">Range — cycles never mixed</h3>
        <dl className="mt-2">
        <Row label={`Quoted range (${model.rangeCycle})`} value={fmtKm(model.rangeKm)} />
        <Row
          label="WLTP estimate"
          value={model.rangeWltpEstKm !== null ? fmtKm(model.rangeWltpEstKm) : model.rangeCycle === 'WLTP' ? fmtKm(model.rangeKm) : 'Not verified'}
        />
        <Row label="Nigeria planning range — mixed use" value={`${fmtKm(nigeriaPlanningRange(model, 'mixed'))} (WLTP × 0.85, model)`} />
        <Row label="Nigeria planning range — motorway" value={`${fmtKm(nigeriaPlanningRange(model, 'motorway'))} (WLTP × 0.72, model)`} />
        <Row
          label="Consumption"
          value={model.consumptionKwhPer100Km !== null ? `${model.consumptionKwhPer100Km} kWh/100 km (${model.rangeCycle})` : 'Not verified'}
        />
      </dl>
      <p className="mt-2 text-xs text-muted">
        CLTC is the most optimistic cycle, WLTP the export figure, EPA the most conservative. The Nigeria
        planning range is a labelled model, not a measurement — no Nigeria real-world range dataset exists.
      </p>
    </section>

    <section className="rounded-xl border border-line bg-card p-4 ">
      <h3 className="font-semibold">Battery &amp; performance</h3>
      <dl className="mt-2">
      <Row label="Battery" value={`${model.batteryGrossKwh} kWh ${model.batteryChemistry}${model.batteryUsableKwh !== null && model.batteryUsableKwh !== model.batteryGrossKwh ? ` (${model.batteryUsableKwh} usable)` : ''}`} />
      <Row label="Warranty" value={model.batteryWarranty} />
      <Row label="Motor" value={`${model.motorKw} kW${model.torqueNm !== null ? ` · ${model.torqueNm} N·m` : ''}`} />
      <Row label="0–100 km/h" value={model.accel0To100S !== null ? `${model.accel0To100S} s` : 'Not verified'} />
      <Row label="Top speed" value={model.topSpeedKmh !== null ? `${model.topSpeedKmh} km/h` : 'Not verified'} />
      <Row label="Ground clearance" value={clearanceLabel(model)} />
      <Row label="Size (L × W × H)" value={`${model.lengthMm} × ${model.widthMm} × ${model.heightMm} mm`} />
      <Row label="Boot / frunk" value={`${model.bootLitres !== null ? `${model.bootLitres} L` : 'Not verified'}${model.frunkLitres !== null ? ` / ${model.frunkLitres} L` : ''}`} />
      <Row label="Heat pump" value={model.heatPump === null ? 'Not verified' : model.heatPump ? 'Yes' : 'No'} />
      <Row label="Euro NCAP" value={model.euroNcapStars !== null ? `${model.euroNcapStars} stars` : 'Not verified'} />
    </dl>
    <p className="mt-2 text-xs text-muted">
      {model.batteryChemistry === 'LFP'
        ? 'LFP tolerates daily 100% charging and Nigerian heat better than NMC; calibrate weekly.'
        : 'NMC / NCA: keep at 70–80% for daily use in heat; 100% regularly degrades the pack ~20–30% faster.'}{' '}
      Average degradation across fleets is ~2.3%/yr.
    </p>
    <table className="mt-3 w-full text-sm">
      <thead>
        <tr className="border-b text-left text-muted">
          <th className="py-1">Year</th>
          <th className="py-1 text-right">Battery</th>
          <th className="py-1 text-right">Nigeria range (mixed)</th>
        </tr>
      </thead>
      <tbody>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((year) => {
          const pct = Math.pow(1 - 0.023, year)
          return (
            <tr key={year} className="border-b border-line last:border-0">
              <td className="py-1">Year {year}</td>
              <td className="py-1 text-right font-medium">{(pct * 100).toFixed(0)}%</td>
              <td className="py-1 text-right font-medium">{fmtKm(nigeriaPlanningRange(model, 'mixed') * pct)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
    <p className="mt-2 text-xs text-muted">
      At the 2.3%/yr fleet-average degradation figure — a labelled model, not a measurement of this
      car. Year 5 is {(Math.pow(1 - 0.023, 5) * 100).toFixed(0)}% of new.
    </p>
  </section>

  <section className="rounded-xl border border-line bg-card p-4 ">
    <h3 className="font-semibold">Charging — the connector is the whole story</h3>
    <dl className="mt-2">
    <Row label="China-spec connectors" value={`${model.connectorAcChina} AC · ${model.connectorDcChina} DC`} />
    <Row label="Export connectors" value={`${model.connectorAcExport} AC · ${model.connectorDcExport} DC`} />
    <Row label="On-board charger (AC cap)" value={model.onBoardChargerKw !== null ? `${model.onBoardChargerKw} kW` : 'Not verified — confirm on the exact car'} />
    <Row label="Effective AC power on a 7 kW wallbox" value={model.onBoardChargerKw !== null ? `${effectiveAcKw(7, model.onBoardChargerKw)} kW` : '—'} />
    <Row label="0–100% on 7 kW at home" value={acHours} />
    <Row label="0–100% on a standard socket (~2.3 kW)" value={fmtHours(acChargeHours(model.batteryGrossKwh, 2.3, model.onBoardChargerKw))} />
    <Row label="0–100% on 11 kW" value={fmtHours(acChargeHours(model.batteryGrossKwh, 11, model.onBoardChargerKw))} />
    <Row label="0–100% on 22 kW" value={fmtHours(acChargeHours(model.batteryGrossKwh, 22, model.onBoardChargerKw))} />
    <Row
      label="One full charge (wall energy, incl. ~10% losses)"
      value={`Band A ${fmtNgn(wallKwh * bandARate)} · public DC ${fmtNgn(wallKwh * publicDcRate)}`}
    />
    <Row label="DC peak" value={model.dcChargePeakKw !== null ? `${model.dcChargePeakKw} kW (theoretical in Nigeria)` : 'Not verified'} />
    <Row label="10–80% DC" value={model.dc10To80Min !== null ? `${model.dc10To80Min} min (at peak power)` : 'Not verified'} />
    <Row
      label="10–80% on Nigeria's fastest public DC (60 kW)"
      value={fmtHours(dcChargeHours10To80(model.batteryGrossKwh, 60))}
    />
    <Row label="Vehicle-to-load" value={model.v2lKw !== null ? `${model.v2lKw} kW` : 'No'} />
  </dl>
  <p className="mt-2 text-xs text-muted">
    China-spec cars are GB/T. A Type 2 → GB/T AC adapter (~7 kW) exists and works. No official approval
    was found for any CCS2 → GB/T DC adapter — DC adapters are carmaker-confirmed only; never buy one on
    a seller's word. Best practice: ship a GB/T-native wallbox with the car.
  </p>
</section>

<section className="rounded-xl border border-line bg-card p-4 ">
  <h3 className="font-semibold">Software scorecard — {sw.score} / {sw.max}</h3>
  <p className="mt-1 text-sm text-secondary ">
    One point each for: native English; CarPlay / Android Auto available in some form; no English
    workaround needed; phone app works without a Chinese number; no master-account transfer required.
    A planning signal, not a measurement.
  </p>
  <ul className="mt-2 space-y-1 text-sm">
    {sw.points.map((p) => (
      <li key={p.label} className="flex justify-between gap-4">
        <span className="text-muted">{p.label}</span>
        <span className="font-medium">{p.earned ? 'Yes' : 'No'}</span>
      </li>
    ))}
  </ul>
  <dl className="mt-2">
  <Row label="Native English (China-spec)" value={model.englishNative === 'yes' ? 'Yes' : model.englishNative === 'no' ? 'No' : model.englishNative === 'export-only' ? 'Export spec only' : 'Partial'} />
  <Row label="English note" value={model.englishNote} />
  <Row label="Workaround" value={model.englishWorkaround} />
  <Row label="CarPlay / Android Auto" value={model.carplayAndroidAuto} />
  <Row label="Phone app needs a Chinese number" value={model.appNeedsChineseNumber ? 'Yes' : 'No'} />
  <Row label="Master-account transfer in China" value={model.appTransferRequiredInChina ? 'Required — before the car leaves China' : 'Not required'} />
  <Row label="Sideloadable apps?" value="Not verified — confirm on the exact car" />
  <Row label="OTA-safe after export?" value="Not verified — confirm on the exact car" />
</dl>
<p className="mt-2 text-xs text-muted">
  Confirm English on the exact unit, in writing. Workarounds can be reset by an over-the-air update.
    Free public Chinese-number inboxes almost never receive OTPs — use a paid private virtual number.
</p>
</section>

<section className="rounded-xl border border-line bg-card p-4 ">
  <h3 className="font-semibold">Prices — with source and date, never a quote</h3>
  <dl className="mt-2">
  <Row
    label="China price"
    value={
      model.chinaPriceCny !== null
      ? `¥${model.chinaPriceCny.toLocaleString('en-US')} (${chinaNgn ?? '—'})`
      : 'Not verified'
    }
  />
  <Row label="China price source" value={`${model.chinaPriceSource} · ${model.chinaPriceDate}`} />
  <Row label="Nigeria guide price" value={nigeriaPrice ?? 'Not published — use the landed-cost calculator'} />
  <Row label="Nigeria price source" value={`${model.nigeriaPriceSource} · ${model.nigeriaPriceDate}`} />
  <Row label="FX used" value={`₦${model.fxUsdNgn.toLocaleString('en-NG')}/$ · ${model.fxDate}`} />
  <Row label="Confidence" value={model.confidence.replace('-', ' ')} />
  <Row label="Support in Nigeria" value={model.dealerSupportNigeria} />
</dl>
{model.chinaPriceUsd !== null && (
    <p className="mt-2 text-xs text-muted">
      China list price in naira: {fmtNgn(model.chinaPriceUsd * model.fxUsdNgn)} — list price only,
      excluding shipping, insurance, duty, port / clearing, registration and dealer margin.
    </p>
  )}
</section>

<button
  type="button"
  onClick={onUseInCalculator}
  className="min-h-11 w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-[#111827] hover:brightness-95"
  >
Work out the landed cost for this car →
</button>
</div>
)
}
