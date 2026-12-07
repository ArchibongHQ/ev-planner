import { useEffect, useMemo, useState } from 'react'
import CarDetail from './components/CarDetail'
import ChargingTab from './components/ChargingTab'
import LandedCostTab from './components/LandedCostTab'
import MoneyTab from './components/MoneyTab'
import PricesPage from './components/PricesPage'
import Selector from './components/Selector'
import WorkflowTab from './components/WorkflowTab'
import { clearanceLabel, entryPriceNgn, nigeriaPlanningRange, type ChargingLife, type EvModel, type SelectionCriteria } from './engine/selection'
import modelsData from './data/models.json'
import { decodeShare, encodeShare } from './lib/share'
import { fmtKm, fmtNgnM } from './lib/format'

const MODELS = modelsData as unknown as EvModel[]

type Tab = 'select' | 'car' | 'landed' | 'workflow' | 'charging' | 'money' | 'prices' | 'tips'

const TABS: { id: Tab; label: string }[] = [
  { id: 'select', label: 'Select a car' },
  { id: 'landed', label: 'Landed cost' },
  { id: 'workflow', label: 'Import workflow' },
  { id: 'charging', label: 'Charging & solar' },
  { id: 'money', label: 'Money' },
  { id: 'prices', label: 'Prices' },
  { id: 'tips', label: 'Research tips' },
]

export default function App() {
  const initial = useMemo(() => decodeShare(window.location.search), [])
  // Share-link values are untrusted input — unknown tab / model / charging /
  // powertrain values fall back to the defaults instead of an empty screen.
  const VALID_TABS: Tab[] = ['select', 'car', 'landed', 'workflow', 'charging', 'money', 'prices', 'tips']
  const VALID_CHARGING: ChargingLife[] = ['solar-home', 'grid-home', 'public-only', 'none-yet']
  const VALID_POWERTRAIN: Array<SelectionCriteria['powertrain']> = ['BEV', 'EREV', 'any']
  const [tab, setTab] = useState<Tab>(VALID_TABS.includes(initial.tab as Tab) ? (initial.tab as Tab) : 'select')
  const [selectedModelId, setSelectedModelId] = useState<string | null>(
    initial.model !== undefined && MODELS.some((m) => m.id === initial.model) ? initial.model : 'xpeng-g6-685',
  )
  const [criteria, setCriteria] = useState<SelectionCriteria>({
      budgetNgnMax: initial.budget ?? null,
      minNigeriaRangeKm: null,
      minClearanceMm: null,
      minSeats: null,
      bodyType: null,
      powertrain: VALID_POWERTRAIN.includes(initial.powertrain as SelectionCriteria['powertrain'])
        ? (initial.powertrain as SelectionCriteria['powertrain'])
        : 'BEV',
      englishNativeOnly: initial.english === 'native',
      showAll: false,
      includeWatchlist: false,
    })
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [monthlyKm, setMonthlyKm] = useState(initial.km ?? 1000)
  const [chargingLife, setChargingLife] = useState<ChargingLife>(
    VALID_CHARGING.includes(initial.charging as ChargingLife) ? (initial.charging as ChargingLife) : 'solar-home',
  )
  const [dark, setDark] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
      document.documentElement.classList.toggle('dark', dark)
    }, [dark])

  const selectedModel = MODELS.find((m) => m.id === selectedModelId) ?? null
  const compareModels = compareIds.flatMap((id) => {
    const m = MODELS.find((x) => x.id === id)
    return m ? [m] : []
  })

  const toggleCompare = (id: string) =>
    setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 3 ? ids : [...ids, id]))

  const shareUrl = () =>
    `${window.location.origin}${encodeShare({
      tab,
      model: selectedModelId ?? undefined,
      budget: criteria.budgetNgnMax ?? undefined,
      km: monthlyKm,
      charging: chargingLife,
      english: criteria.englishNativeOnly ? 'native' : undefined,
      powertrain: criteria.powertrain,
    })}`

  const share = async () => {
    const url = shareUrl()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', url)
    }
  }

  return (
    <div className="min-h-screen bg-page text-ink ">
      <header className="border-b border-line bg-card ">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">EV Planner</h1>
            <p className="text-[13px] text-secondary">
              by ArchibongHQ — pick an electric car, work out what it really costs to bring it from
              China to Nigeria — and whether it makes sense on your charging life.
            </p>
          </div>
          <div className="no-print flex gap-2">
            <button type="button" onClick={() => setDark((d) => !d)} className="min-h-11 rounded-lg border border-line px-3.5 text-sm ">
              {dark ? 'Light' : 'Dark'}
            </button>
            <button type="button" onClick={share} className="min-h-11 rounded-lg border border-line px-3.5 text-sm ">
              {copied ? 'Link copied' : 'Copy share link'}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareUrl())}`}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center rounded-lg border border-line px-3.5 text-sm "
            >
              Share on WhatsApp
            </a>
            <button type="button" onClick={() => window.print()} className="min-h-11 rounded-lg bg-accent px-3.5 text-sm font-medium text-[#111827] hover:brightness-95">
              Print / PDF
            </button>
          </div>
        </div>
        <div className="border-t border-line">
          <p className="telemetry-strip mx-auto max-w-6xl px-6 py-2 font-mono text-xs tabular-nums text-secondary">
            <span>35 cars</span><span aria-hidden="true">·</span>
            <span>12 shortlist</span><span aria-hidden="true">·</span>
            <span>FX ₦1,384.06/$</span><span aria-hidden="true">·</span>
            <span>Prices checked 4 Dec 2026</span><span aria-hidden="true">·</span>
            <span>G6 landed ₦44.27m–₦56.75m</span>
          </p>
        </div>
        <div className="relative">
          <nav className="planner-tabs no-print mx-auto max-w-6xl gap-1 px-6 pb-3" aria-label="Sections">
          {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id || (t.id === 'select' && tab === 'car') ? 'page' : undefined}
                className={`min-h-11 whitespace-nowrap rounded-full px-3 text-sm font-medium ${
                    tab === t.id || (t.id === 'select' && tab === 'car')
                    ? 'bg-accent text-[#111827]'
                    : 'bg-raised text-ink hover:bg-raised '
                  }`}
                >
                {t.label}
              </button>
            ))}
          </nav>
          <span aria-hidden="true" className="planner-tabs-fade" />
        </div>
    </header>

    <main className="mx-auto max-w-6xl px-6 py-6">
      {tab === 'select' && (
          <>
            <div className="no-print mb-4 grid gap-3 rounded-xl border border-line bg-card p-4 sm:grid-cols-2 ">
              <label htmlFor="monthly-km" className="block text-sm">
                <span className="font-medium">Monthly driving (km)</span>
                <input id="monthly-km"
                  type="number"
                  className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
                  value={monthlyKm}
                  onChange={(e) => setMonthlyKm(Number(e.target.value) || 1000)}
              />
              </label>
              <label htmlFor="charging-life" className="block text-sm">
                <span className="font-medium">Your charging life</span>
                <select id="charging-life"
                  className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
                  value={chargingLife}
                  onChange={(e) => setChargingLife(e.target.value as ChargingLife)}
                >
                <option value="solar-home">Solar at home</option>
                <option value="grid-home">Grid at home</option>
                <option value="public-only">Public charging only</option>
                <option value="none-yet">No home charging yet</option>
              </select>
            </label>
          </div>
          <Selector
            models={MODELS}
            criteria={criteria}
            onCriteria={setCriteria}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onSelect={(id) => {
              setSelectedModelId(id)
              setTab('car')
            }}
        />
          {compareModels.length >= 2 && (
              <section className="mt-6 rounded-xl border border-line bg-card p-4 ">
                <h2 className="font-semibold">Compare — {compareModels.length} cars</h2>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="py-1"> </th>
                        {compareModels.map((m) => (
                              <th key={m.id} className="py-1">{m.brand} {m.model}</th>
                            ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(
                          [
                            {
                              section: 'Price',
                              rows: [
                                ['Entry price', (m: EvModel) => (entryPriceNgn(m) !== null ? fmtNgnM(entryPriceNgn(m)!) : 'Not published'), 'min', (m: EvModel) => entryPriceNgn(m), 'Lowest'],
                              ],
                            },
                            {
                              section: 'Range & battery',
                              rows: [
                                ['Nigeria range (mixed)', (m: EvModel) => fmtKm(nigeriaPlanningRange(m, 'mixed')), 'max', (m: EvModel) => nigeriaPlanningRange(m, 'mixed'), 'Longest'],
                                ['Battery', (m: EvModel) => `${m.batteryGrossKwh} kWh ${m.batteryChemistry}`, 'max', (m: EvModel) => m.batteryGrossKwh, 'Largest'],
                                ['DC peak', (m: EvModel) => (m.dcChargePeakKw !== null ? `${m.dcChargePeakKw} kW` : '—'), 'max', (m: EvModel) => m.dcChargePeakKw, 'Highest'],
                              ],
                            },
                            {
                              section: 'Practical',
                              rows: [
                                ['Clearance', (m: EvModel) => clearanceLabel(m), 'max', (m: EvModel) => m.groundClearanceMinMm, 'Highest'],
                                ['English', (m: EvModel) => (m.englishNative === 'yes' ? 'Native' : m.englishNative === 'no' ? 'None' : 'Partial'), 'max', (m: EvModel) => (m.englishNative === 'yes' ? 1 : 0), 'Native'],
                                ['Boot', (m: EvModel) => (m.bootLitres !== null ? `${m.bootLitres} L` : '—'), 'max', (m: EvModel) => m.bootLitres, 'Largest'],
                              ],
                            },
                          ] as { section: string; rows: [string, (m: EvModel) => string, 'min' | 'max', (m: EvModel) => number | null, string][] }[]
                        ).flatMap(({ section, rows }) => [
                          <tr key={`section-${section}`}>
                            <th colSpan={compareModels.length + 1} className="pb-1 pt-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                              {section}
                            </th>
                          </tr>,
                          ...rows.map(([label, fn, dir, valueFn, word]) => {
                            const values = compareModels.map(valueFn)
                            const valid = values.filter((v): v is number => v !== null)
                            const best = valid.length > 0 ? (dir === 'min' ? Math.min(...valid) : Math.max(...valid)) : null
                            const leaders = best === null ? [] : values.map((v) => v === best)
                            const uniqueLeader = leaders.filter(Boolean).length === 1
                            return (
                              <tr key={label} className="border-b border-line last:border-0 ">
                                <td className="py-1.5 pr-2 text-muted">{label}</td>
                                {compareModels.map((m, i) => (
                                      <td key={m.id} className="py-1.5 font-medium">
                                        {fn(m)}
                                        {uniqueLeader && leaders[i] && (
                                          <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-text">{word}</span>
                                        )}
                                      </td>
                                    ))}
                              </tr>
                            )
                          }),
                        ])}
                      <tr>
                        <td className="py-1.5 pr-2 text-muted">Why not this one?</td>
                        {compareModels.map((m) => (
                              <td key={m.id} className="py-1.5 align-top text-xs text-secondary ">
                                {m.nigeriaFlags.length > 0 ? m.nigeriaFlags.join('; ') : 'No flags on the current filters.'}
                              </td>
                            ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            )}
        </>
      )}

    {tab === 'car' && selectedModel && (
        <CarDetail
          model={selectedModel}
          onBack={() => setTab('select')}
        onUseInCalculator={() => setTab('landed')}
      />
      )}
    {tab === 'car' && !selectedModel && (
        <p className="text-sm">Pick a car from the selector first.</p>
      )}

    {tab === 'landed' && (
        <LandedCostTab models={MODELS} selectedModelId={selectedModelId} onSelectModel={setSelectedModelId} />
      )}
    {tab === 'workflow' && <WorkflowTab model={selectedModel} />}
    {tab === 'charging' && <ChargingTab model={selectedModel} />}
    {tab === 'money' && (
        <MoneyTab models={MODELS} selectedModelId={selectedModelId} monthlyKm={monthlyKm} chargingLife={chargingLife} />
      )}
    {tab === 'prices' && <PricesPage />}

    {tab === 'tips' && (
        <div className="space-y-4">
          <section className="rounded-xl border border-line bg-card p-4 ">
            <h2 className="font-semibold">Research on video — what to look for in a tear-down</h2>
            <p className="mt-2 text-sm text-secondary ">
              Chinese reviews and tear-downs on video platforms often reveal more than polished
              international content: battery-pack construction, underbody protection, weld quality,
              wiring, and how the car is actually put together. Watch for the pack's ground clearance
              and underbody armour, not just the headline range.
            </p>
            <p className="mt-2 text-sm text-secondary ">
              Correction: the video linked in the original brief (BV1VFT96tEBt) is <strong>not</strong> a
              G6 video. It is a July 2026 teardown of the MG 4X vs Leapmotor B10 — useful as an example
              of the teardown format, not as a G6 source.
            </p>
          </section>
          <section className="rounded-xl border border-line bg-card p-4 ">
            <h2 className="font-semibold">Honest gaps — what this planner does not know</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-secondary ">
              <li><strong>Duty:</strong> no single agreed figure exists in public sources (4 Dec 2026). Four scenarios are shown; verify with Customs or a licensed clearing agent.</li>
              <li><strong>IDEC process:</strong> steps, fee and timing are unpublished. One agent claims ≥60 days.</li>
              <li><strong>PPI pricing and English-language booking:</strong> not verified — shown as “confirm at booking”.</li>
              <li><strong>Resale values:</strong> no Nigerian used-EV price series exists — resale is a user-entered sensitivity, not a forecast.</li>
              <li><strong>Public charging:</strong> no operator publishes live availability. Every directory entry says “confirm before you go”.</li>
              <li><strong>Real-world range in Nigeria:</strong> no dataset exists. The Nigeria planning range is a labelled model (WLTP × 0.85 mixed / × 0.72 motorway).</li>
              <li><strong>Clearance:</strong> sources disagree on several models (e.g. one model is quoted at 150 mm and at 175 mm). The planner shows the range.</li>
              <li><strong>Ground clearance, boot and 0–100 figures</strong> are marked “not verified” on several models — never filled from a different trim.</li>
            </ul>
          </section>
          <section className="rounded-xl border border-line bg-card p-4 ">
            <h2 className="font-semibold">The checks that matter most</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-secondary ">
              <li>VIN history before paying anything — a car advertised at 800 km turned out to have 13,600 km.</li>
              <li>Independent inspection with a battery-health (SoH) reading — a history report does not measure SoH.</li>
              <li>Master-account transfer before the car leaves China — without it, the app, cameras and remote features do not work.</li>
              <li>English confirmed on the exact unit, in writing — workarounds can be reset by an update.</li>
              <li>Support arranged before shipping — parts come from China, lead time is weeks.</li>
            </ol>
          </section>
        </div>
      )}
  </main>

  <footer className="planner-footer border-t border-line bg-card ">
    <div className="mx-auto max-w-6xl px-6 py-4 text-xs text-muted">
      <p>
        EV Planner by ArchibongHQ — Peter Archibong. Prices and duty figures checked 4 Dec 2026; every
        figure carries its source and date in the app. Nothing here is a quote, legal advice or customs
        advice — confirm the duty stack with Nigeria Customs or a licensed clearing agent, and confirm
        English, connectors and battery health on the exact car before paying. No account, no tracking;
        all maths runs on your device. FX ₦1,384.06/$ official, 3 Dec 2026.
      </p>
    </div>
  </footer>
</div>
)
}
