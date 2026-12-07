import { useMemo, useState } from 'react'
import {
  acChargeHours,
  blendedCostPerKm,
  costPerKmTable,
  dcChargeHours10To80,
  effectiveAcKw,
  monthlyWallKwh,
  normaliseMix,
  solarKwpBand,
} from '../engine/charging'
import type { EvModel } from '../engine/selection'
import chargingData from '../data/charging.json'
import { fmtHours, fmtNgn } from '../lib/format'

export interface ChargingTabProps {
  model: EvModel | null
}

export default function ChargingTab({ model }: ChargingTabProps) {
  const [monthlyKm, setMonthlyKm] = useState(1000)
  const [daySharePct, setDaySharePct] = useState(70)
  const [mix, setMix] = useState({ solar: 60, grid: 30, publicAc: 5, publicDc: 5 })
  const [wallboxKw, setWallboxKw] = useState(7)

  const band = useMemo(() => solarKwpBand(monthlyKm), [monthlyKm])
  const wallKwh = useMemo(() => monthlyWallKwh(monthlyKm), [monthlyKm])
  const table = useMemo(() => costPerKmTable(), [])
  const blended = useMemo(
    () =>
      blendedCostPerKm({
        solar: mix.solar / 100,
        grid: mix.grid / 100,
        publicAc: mix.publicAc / 100,
        publicDc: mix.publicDc / 100,
      }),
    [mix],
  )
  const mixTotal = mix.solar + mix.grid + mix.publicAc + mix.publicDc
  const normalised = useMemo(
    () =>
      normaliseMix({
        solar: mix.solar / 100,
        grid: mix.grid / 100,
        publicAc: mix.publicAc / 100,
        publicDc: mix.publicDc / 100,
      }),
    [mix],
  )
  const petrolPerKm = table.find((r) => r.source.startsWith('Petrol'))!.nairaPerKm
  const battery = model?.batteryGrossKwh ?? 68.5
  const obc = model?.onBoardChargerKw ?? null

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-accent/30 bg-accent-soft p-4 ">
        <h2 className="font-semibold text-ink ">Home charging is the whole business case</h2>
        <p className="mt-1 text-sm">
          An EV charged mostly on public DC at ₦500/kWh saves only ~20–28% vs a petrol car. Charged at home
          on solar or Band A, it saves ~65–100%. If you cannot charge at home, read the Money tab before
          you buy anything.
        </p>
      </div>

      <section className="rounded-xl border border-line bg-card p-4 ">
        <h3 className="font-semibold">Home charging — {model ? `${model.brand} ${model.model}` : 'pick a car first'}</h3>
        <label htmlFor="wallbox-kw" className="mt-3 block text-sm font-medium">
          Wallbox size: {wallboxKw} kW
          <input id="wallbox-kw" type="range" min={3} max={22} step={1} value={wallboxKw} onChange={(e) => setWallboxKw(Number(e.target.value))} className="mt-1 min-h-11 w-full" />
          </label>
          <dl className="mt-2 space-y-1 text-sm">
          <div className="flex justify-between"><dt>On-board charger cap</dt><dd className="font-semibold">{obc !== null ? `${obc} kW` : 'Not verified — confirm on the exact car'}</dd></div>
      <div className="flex justify-between"><dt>Effective AC power</dt><dd className="font-semibold">{effectiveAcKw(wallboxKw, obc)} kW</dd></div>
  <div className="flex justify-between"><dt>0–100% at home</dt><dd className="font-semibold">{fmtHours(acChargeHours(battery, wallboxKw, obc))}</dd></div>
<div className="flex justify-between"><dt>10–80% on Nigeria's fastest public DC (60 kW)</dt><dd className="font-semibold">{fmtHours(dcChargeHours10To80(battery, 60))}</dd></div>
</dl>
<ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-secondary ">
  <li>Best practice: <strong>ship a GB/T-native wallbox with the car</strong> — it avoids adapters entirely at home, where ~95% of charging happens.</li>
  <li>A Type 2 → GB/T AC adapter (~7 kW) exists and works. No official approval was found for any CCS2 → GB/T DC adapter — DC adapters are <strong>carmaker-confirmed only</strong>.</li>
  <li>Most Chinese GB/T cars have a single-phase on-board charger capped at ~7 kW, so an 11 / 22 kW wallbox usually still delivers 7 kW.</li>
  <li>Wallbox in Nigeria: ₦550,000–₦2,220,000 for nominally the same 7 kW. Installation is a site-survey quote — cable run, earthing, dedicated circuit, protection. Poor earthing is a real failure mode in Nigerian homes.</li>
</ul>
<h4 className="mt-3 text-sm font-semibold">Home electrical checklist — confirm before the wallbox goes in</h4>
<ul className="mt-1 space-y-1 text-sm text-secondary ">
  {[
      'Dedicated circuit for the wallbox — never a shared socket circuit',
      'Earthing tested — poor earthing is a real failure mode in Nigerian homes',
      'Cable run surveyed — length and route priced in the install quote',
      'Protection fitted — RCBO / surge protection on the charger circuit',
      'Load check — the house supply carries the charger plus the existing loads',
    ].map((item) => (
      <li key={item} className="flex items-start gap-2">
        <span aria-hidden="true" className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-line" />
        {item}
      </li>
    ))}
</ul>
</section>

<section className="rounded-xl border border-line bg-card p-4 ">
  <h3 className="font-semibold">Solar sizing for the car</h3>
  <label htmlFor="charging-monthly-km" className="mt-3 block text-sm font-medium">
    Monthly driving: {monthlyKm.toLocaleString('en-NG')} km
    <input id="charging-monthly-km" type="range" min={500} max={5000} step={250} value={monthlyKm} onChange={(e) => setMonthlyKm(Number(e.target.value))} className="mt-1 min-h-11 w-full" />
    </label>
    <label htmlFor="day-share" className="mt-3 block text-sm font-medium">
      Share charged in daylight: {daySharePct}%
      <input id="day-share" type="range" min={0} max={100} step={5} value={daySharePct} onChange={(e) => setDaySharePct(Number(e.target.value))} className="mt-1 min-h-11 w-full" />
      </label>
      <dl className="mt-2 space-y-1 text-sm">
      <div className="flex justify-between"><dt>Energy from the wall (15 kWh/100 km + 10% losses)</dt><dd className="font-semibold">{Math.round(wallKwh)} kWh/month</dd></div>
  <div className="flex justify-between"><dt>Additional PV needed (worst month, 4.1 sun-hours)</dt><dd className="font-semibold">{band.lowKwp.toFixed(1)}–{band.highKwp.toFixed(1)} kWp</dd></div>
<div className="flex justify-between"><dt>Charged directly from PV (daylight)</dt><dd className="font-semibold">{Math.round((wallKwh * daySharePct) / 100)} kWh/month</dd></div>
<div className="flex justify-between"><dt>Charged from battery / grid at night</dt><dd className="font-semibold">{Math.round((wallKwh * (100 - daySharePct)) / 100)} kWh/month</dd></div>
</dl>
<p className="mt-2 text-xs text-muted">
  The car needs only ~1.5–2 kWp of <em>additional</em> PV per 1,000 km/month — not a whole new solar
  system, if you already have solar. If you do not, the car alone does not justify a solar system;
  the house does. Solar is pre-paid energy, not free energy: marginal cost ₦0/kWh on a sunk system,
  levelised cost ~₦140–190/kWh on a new one.
</p>
</section>

<section className="rounded-xl border border-line bg-card p-4 ">
  <h3 className="font-semibold">Cost per km — your charging mix</h3>
  <div className="mt-3 grid gap-3 sm:grid-cols-2">
    {(
        [
          ['solar', 'Home solar (marginal)'],
          ['grid', 'Grid — Band A'],
          ['publicAc', 'Public AC'],
          ['publicDc', 'Public DC'],
        ] as const
      ).map(([key, label]) => (
          <label htmlFor={`mix-${key}`} key={key} className="block text-sm font-medium">
            {label}: {mix[key]}%
            <input id={`mix-${key}`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={mix[key]}
              onChange={(e) => setMix({ ...mix, [key]: Number(e.target.value) })}
            className="mt-1 min-h-11 w-full"
          />
          </label>
        ))}
  </div>
  <p className="text-xs text-muted">Shares add to {mixTotal}% — blended on the normalised mix: {Math.round(normalised.solar * 100)}% solar · {Math.round(normalised.grid * 100)}% grid · {Math.round(normalised.publicAc * 100)}% public AC · {Math.round(normalised.publicDc * 100)}% public DC.</p>
  <p className="mt-2 text-base tabular-nums">
    Blended cost: <strong>{fmtNgn(blended)}/km</strong> · {fmtNgn(blended * monthlyKm)}/month · vs petrol{' '}
    <strong>{fmtNgn(petrolPerKm)}/km</strong> ({fmtNgn(petrolPerKm * monthlyKm)}/month)
  </p>
  <p className="mt-1 text-xs text-muted">
    Blended electricity price: ₦{Math.round((blended / 15) * 100)}/kWh at the 15 kWh/100 km planning consumption.
  </p>
  {normalised.publicDc > 0.5 && (
    <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm dark:bg-amber-950/40">
      <strong>Public-DC trap:</strong> at {Math.round(normalised.publicDc * 100)}% public DC you save
      only {Math.round((1 - blended / petrolPerKm) * 100) > 0 ? `${Math.round((1 - blended / petrolPerKm) * 100)}%` : 'nothing'} vs
      petrol — and the Money tab verdict flips to “Don’t buy (yet)” at 70%+ public DC with public-only
      charging. Home charging is what makes the EV pay.
    </p>
  )}
  <table className="mt-3 w-full text-sm">
    <thead>
      <tr className="border-b text-left text-muted">
        <th className="py-1">Source</th>
        <th className="py-1 text-right">₦/km</th>
        <th className="py-1 text-right">₦/1,000 km</th>
      </tr>
    </thead>
    <tbody>
      {table.map((r) => (
            <tr key={r.source} className="border-b border-line last:border-0 ">
              <td className="py-1.5">{r.source}<span className="block text-xs text-muted">{r.note}</span></td>
              <td className="py-1.5 text-right font-medium">{fmtNgn(r.nairaPerKm)}</td>
              <td className="py-1.5 text-right font-medium">{fmtNgn(r.nairaPer1000Km)}</td>
            </tr>
          ))}
    </tbody>
  </table>
</section>

<section className="rounded-xl border border-line bg-card p-4 ">
  <h3 className="font-semibold">Public charging — Lagos / Abuja only (checked {chargingData.lastChecked})</h3>
  <p className="mt-1 text-sm text-secondary ">{chargingData.note}</p>
  <div className="mt-3 space-y-3">
    {chargingData.operators.map((o) => (
          <article key={o.name} className="rounded-lg border border-line p-3 text-sm ">
          <h4 className="font-semibold">{o.name} — {o.price}</h4>
          <p className="text-secondary ">{o.area}</p>
          <p className="text-secondary ">Power: {o.power} · Connectors: {o.connectors} · Hours: {o.hours}</p>
          <p className="text-xs text-muted">{o.status} ({o.verified})</p>
        </article>
      ))}
</div>
<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm dark:bg-amber-950/40">
  <strong>Road-trip honesty:</strong> {chargingData.roadTripNote}
</p>
</section>
</div>
)
}
