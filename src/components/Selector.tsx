import {
  clearanceDisagrees,
  clearanceRange,
  entryPriceNgn,
  filterModels,
  nigeriaPlanningRange,
  type EvModel,
  type Powertrain,
  type SelectionCriteria,
} from '../engine/selection'
import { costPerKmTable } from '../engine/charging'
import { fmtNgn, fmtNgnM, fmtKm } from '../lib/format'
import CarPhoto from './CarPhoto'

export interface SelectorProps {
  models: EvModel[]
  criteria: SelectionCriteria
  onCriteria: (c: SelectionCriteria) => void
  compareIds: string[]
  onToggleCompare: (id: string) => void
  onSelect: (id: string) => void
}

const BODY_TYPES = ['SUV', 'Hatchback', 'Sedan']

export default function Selector({ models, criteria, onCriteria, compareIds, onToggleCompare, onSelect }: SelectorProps) {
  const results = filterModels(models, criteria)
  const set = (patch: Partial<SelectionCriteria>) => onCriteria({ ...criteria, ...patch })

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-accent/30 bg-accent-soft p-4 ">
        <h2 className="text-base font-semibold text-ink ">Find your car</h2>
        <p className="mt-1 text-sm text-accent-text ">
          BEVs are ranked with BEVs only — hybrids and range-extenders are a separate filter and are never
          compared on BEV range. Range figures are never mixed: CLTC, WLTP and the Nigeria planning range
          are shown separately on every car.
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border border-line bg-card p-4 sm:grid-cols-2 lg:grid-cols-3 ">
        <label htmlFor="budget-max" className="block text-sm">
          <span className="font-medium">Budget (max, ₦)</span>
          <input id="budget-max"
            type="number"
            className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
            value={criteria.budgetNgnMax ?? ''}
            placeholder="e.g. 50000000"
            onChange={(e) => set({ budgetNgnMax: e.target.value ? Number(e.target.value) : null })}
        />
        </label>
        <label htmlFor="min-range" className="block text-sm">
          <span className="font-medium">Minimum Nigeria planning range (km)</span>
          <input id="min-range"
            type="number"
            className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
            value={criteria.minNigeriaRangeKm ?? ''}
            placeholder="Min. planning range, e.g. 300"
            onChange={(e) => set({ minNigeriaRangeKm: e.target.value ? Number(e.target.value) : null })}
        />
          <span className="text-xs text-muted">Minimum Nigeria planning range (mixed use)</span>
        </label>
        <label htmlFor="min-clearance" className="block text-sm">
          <span className="font-medium">Min. ground clearance (mm)</span>
          <input id="min-clearance"
            type="number"
            className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
            value={criteria.minClearanceMm ?? ''}
            placeholder="e.g. 160"
            onChange={(e) => set({ minClearanceMm: e.target.value ? Number(e.target.value) : null })}
        />
          <span className="text-xs text-muted">Low cars stay visible, flagged — never silently dropped</span>
        </label>
        <label htmlFor="min-seats" className="block text-sm">
          <span className="font-medium">Seats (min)</span>
          <select id="min-seats"
            className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
            value={criteria.minSeats ?? ''}
            onChange={(e) => set({ minSeats: e.target.value ? Number(e.target.value) : null })}
          >
          <option value="">Any</option>
          <option value="5">5+</option>
          <option value="7">7</option>
        </select>
      </label>
      <label htmlFor="body-type" className="block text-sm">
        <span className="font-medium">Body type</span>
        <select id="body-type"
          className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
          value={criteria.bodyType ?? ''}
          onChange={(e) => set({ bodyType: (e.target.value || null) as SelectionCriteria['bodyType'] })}
        >
        <option value="">Any</option>
        {BODY_TYPES.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
      </select>
    </label>
    <label htmlFor="powertrain" className="block text-sm">
      <span className="font-medium">Powertrain</span>
      <select id="powertrain"
        className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
        value={criteria.powertrain ?? 'BEV'}
        onChange={(e) => set({ powertrain: e.target.value as Powertrain | 'any' })}
      >
      <option value="BEV">Battery electric (BEV)</option>
      <option value="EREV">Range-extender (EREV)</option>
      <option value="any">Any — ranked separately by type</option>
    </select>
  </label>
  <label htmlFor="filter-native-english" className="flex min-h-11 items-center gap-2 text-sm">
    <input id="filter-native-english"
      type="checkbox"
    className="h-5 w-5 shrink-0"
      checked={criteria.englishNativeOnly ?? false}
      onChange={(e) => set({ englishNativeOnly: e.target.checked })}
  />
    Native English only
  </label>
  <label htmlFor="filter-show-all" className="flex min-h-11 items-center gap-2 text-sm">
    <input id="filter-show-all"
      type="checkbox"
    className="h-5 w-5 shrink-0"
      checked={criteria.showAll ?? false}
      onChange={(e) => set({ showAll: e.target.checked })}
  />
    Show full catalogue (35 cars)
  </label>
  <label htmlFor="filter-watchlist" className="flex min-h-11 items-center gap-2 text-sm">
    <input id="filter-watchlist"
      type="checkbox"
    className="h-5 w-5 shrink-0"
      checked={criteria.includeWatchlist ?? false}
      onChange={(e) => set({ includeWatchlist: e.target.checked })}
  />
    Include watchlist cars
  </label>
</div>

<p className="text-sm text-secondary ">
  {results.length} car{results.length === 1 ? '' : 's'} match. Tick up to 3 to compare them side by side.
</p>

{results.length === 0 && (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-500/40 dark:bg-amber-950/40">
      Nothing matches those filters. Loosen the budget or the clearance minimum — or check the full
      catalogue, where low-clearance cars are flagged rather than hidden.
    </div>
  )}

<div className="grid gap-3 md:grid-cols-2">
  {results.map(({ model, flags }) => {
        const price = entryPriceNgn(model)
        const inCompare = compareIds.includes(model.id)
        // Running cost per km at this car's own consumption — solar at home
        // vs public DC, the two prices that decide the business case.
        const perKm = costPerKmTable(model.consumptionKwhPer100Km ?? 15)
        const solarPerKm = perKm.find((r) => r.source.startsWith('Solar — marginal'))!.nairaPerKm
        const dcPerKm = perKm.find((r) => r.source === 'Public DC')!.nairaPerKm
        return (
          <article
            key={model.id}
            className="rounded-xl border border-line bg-card p-4 "
            >
          <CarPhoto model={model} className="mb-3 h-44 w-full" />
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <div>
                <h3 className="font-semibold">
                  {model.brand} {model.model} <span className="font-normal text-muted">{model.trim}</span>
                </h3>
                <p className="text-xs text-muted">
                  {model.modelYearFrom} · {model.bodyType} · {model.seats} seats · {model.powertrain} ·{' '}
                  {model.drive}
                </p>
              </div>
            </div>
            {model.watchlist && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                  Watchlist
                </span>
              )}
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-xs text-muted">Nigeria range*</dt>
          <dd className="font-semibold">{fmtKm(nigeriaPlanningRange(model, 'mixed'))}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Battery</dt>
      <dd className="font-semibold">
      {model.batteryGrossKwh} kWh {model.batteryChemistry}
    </dd>
  </div>
  <div>
    <dt className="text-xs text-muted">Clearance</dt>
  <dd className="font-semibold whitespace-nowrap">{clearanceRange(model)}</dd>
  {clearanceDisagrees(model) && <span className="block text-xs text-muted">sources disagree</span>}
</div>
<div>
  <dt className="text-xs text-muted">Entry price</dt>
<dd className="font-semibold">{price !== null ? fmtNgnM(price) : 'Not published'}</dd>
{price === null && <span className="block text-xs text-muted">Use the landed-cost calculator</span>}
</div>
<div>
  <dt className="text-xs text-muted">English</dt>
<dd className="font-semibold">
{model.englishNative === 'yes' ? 'Native' : model.englishNative === 'no' ? 'None (China-spec)' : 'Partial'}
</dd>
</div>
<div>
  <dt className="text-xs text-muted">Confidence</dt>
<dd className="font-semibold capitalize">{model.confidence.replace('-', ' ')}</dd>
</div>
</dl>
<p className="mt-2 text-xs text-muted">
  Running cost: {fmtNgn(solarPerKm)}/km on solar at home · {fmtNgn(dcPerKm)}/km on public DC
</p>
<p className="mt-2 text-sm text-secondary ">{model.nigeriaVerdict}</p>
{flags.length > 0 && (
    <ul className="mt-2 space-y-1 text-xs text-amber-800 dark:text-amber-300">
      {flags.map((f) => (
            <li key={f}>Flag: {f}</li>
          ))}
    </ul>
  )}
<div className="mt-3 flex gap-2">
  <button
    type="button"
    onClick={() => onSelect(model.id)}
  className="min-h-11 rounded-lg bg-accent px-3.5 text-sm font-medium text-[#111827] hover:brightness-95"
  >
  View car
</button>
<label htmlFor={`compare-${model.id}`} className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 text-sm ">
  <input id={`compare-${model.id}`}
    type="checkbox"
    className="h-5 w-5 shrink-0"
    checked={inCompare}
    disabled={!inCompare && compareIds.length >= 3}
  onChange={() => onToggleCompare(model.id)}
/>
  Compare
</label>
</div>
</article>
)
})}
</div>
<p className="text-xs text-muted">
  *Nigeria planning range is a labelled model (WLTP × 0.85 mixed use), not a measurement — no
  Nigeria-specific real-world range dataset exists.
</p>
</div>
)
}
