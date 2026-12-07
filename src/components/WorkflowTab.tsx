import { useMemo, useState } from 'react'
import { checkAgeLimit, checkExportCompliance, importTimelineDays, NOTICE_REF } from '../engine/import180'
import type { EvModel } from '../engine/selection'

// Module scope, not render: the current year is stable for the session, and
// calling new Date() inside JSX trips the React Compiler purity lint.
const CURRENT_YEAR = new Date().getFullYear()

const GATES = [
  {
    step: '1. Shortlist',
    detail: 'Pick 2–3 cars from the selector. Confirm model year, battery, trim, charging standard and warranty on each — never buy on model name alone.',
    evidence: 'Shortlist saved in the share link.',
  },
  {
    step: '2. VIN check',
    detail: 'Ask for the VIN and run a history report before paying anything. Carfax / AutoCheck do not work in China — use a China history service. Tiers: Basic $1.99 / Standard $14.99 / Premium $24.99 (Dec 2026). The worked example: a car advertised at 800 km turned out to have 13,600 km.',
    evidence: 'History report saved; advertised mileage vs reported mileage recorded.',
  },
  {
    step: '3. Reserve',
    detail: 'Inventory moves fast across many countries — be ready to reserve quickly once a car checks out. A $500-class reserve is normal; get the deposit-refund condition in writing (refund if the car fails inspection).',
    evidence: 'Written reserve terms, refund condition included.',
  },
  {
    step: '4. Pre-purchase inspection (PPI)',
    detail: 'Hire an independent inspector (268V or Dr. Cha) for a 200+ point EV inspection: battery health / SoH, cell balance, charging and thermal, flood history, accident history, cosmetic issues, mileage-tamper check. These services are not optimised for outsiders — engage them through someone based in China. A history report does NOT measure battery health.',
    evidence: 'PPI report with SoH reading, not just mileage.',
  },
  {
    step: '5. Master-account transfer — before shipping',
    detail: 'The hardest part. Remote features, app control and camera access depend on a master account tied to a Chinese phone number. Get a paid private virtual Chinese number (free public inboxes almost never receive OTPs), set up WeChat early, and have the seller transfer the master account while the car is still in China.',
    evidence: 'You can see the car in the app and lock / unlock it before it ships.',
  },
  {
    step: '6. Ship',
    detail: 'RoRo $1,100–1,600 or 20 ft container $2,300–3,900, 28–45 days at sea to Tin Can / Apapa / Lekki. Load any accessories and the GB/T wallbox into the car before shipping — and declare them.',
    evidence: 'Bill of Lading with the VINs listed; marine insurance certificate.',
  },
  {
    step: '7. Clear',
    detail: 'e-Form M, VehCAP pre-shipment certification, SONCAP, PAAR, SGD on B’Odogwu — via a licensed clearing agent (mandatory in practice). Apply for the IDEC before shipping or the exemption cannot help you.',
    evidence: 'Duty payment proof (Remita), Customs Release / Exit Note, Terminal Delivery Order, gate pass.',
  },
  {
    step: '8. Register',
    detail: 'VREG registration (TIN-linked), NIN, proof of address, NIID-verified insurance, VIO roadworthiness, FRSC / state plate + Proof of Ownership.',
    evidence: 'Plate, vehicle licence and Proof of Ownership in hand.',
  },
]

const DOCS: Record<string, string[]> = {
  'Before paying': [
    'VIN (17 digits; Chinese VINs start with L)',
    'History report (Premium tier, $24.99)',
    'PPI report — battery SoH, flood, accident, mileage tamper',
    'Proforma invoice + sales contract (VIN, year, trim, FOB/CIF, destination port — must match Form M exactly)',
    'Seller / exporter licence check',
    'TIN (FIRS)',
  ],
  'Before shipping': [
    'e-Form M (authorised dealer bank, B’Odogwu)',
    'VehCAP pre-shipment certification',
    'SONCAP Product + Shipment Certificates (Nigeria Single Window)',
    'Export licence (China, licensed exporter)',
    'Marine insurance certificate',
    'Certificate of Origin (CCPIT / China Customs)',
    'Commercial invoice + packing list',
    'Master-account transfer complete (Chinese number + WeChat)',
  ],
  'At the port': [
    'Bill of Lading (consignee = Form M holder; VINs listed)',
    'PAAR',
    'SGD (B’Odogwu, via licensed agent)',
    'Duty payment proof (Remita)',
    'Customs Release Note / Exit Note / Terminal Delivery Order / gate pass',
  ],
  'After clearance': [
    'VREG registration (TIN-linked)',
    'NIN',
    'Proof of address',
    'Insurance certificate (NIID-verified)',
    'VIO roadworthiness',
    'FRSC / state plate + vehicle licence + Proof of Ownership',
  ],
}

export interface WorkflowTabProps {
  model: EvModel | null
}

export default function WorkflowTab({ model }: WorkflowTabProps) {
  const [regDate, setRegDate] = useState('2026-06-01')
  const [appDate, setAppDate] = useState('2026-12-04')
  const [modelYear, setModelYear] = useState(2025)
  const ageCheck = useMemo(() => checkAgeLimit(modelYear), [modelYear])
  const [checked, setChecked] = useState<boolean[]>(() => GATES.map(() => false))
  const compliance = useMemo(() => checkExportCompliance(regDate, appDate), [regDate, appDate])
  const timeline = useMemo(
    () => importTimelineDays(compliance && compliance.branch === 'letter-required' ? 180 - compliance.daysSinceRegistration : 0),
    [compliance],
  )

  const toggle = (i: number) => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))
  const doneCount = checked.filter(Boolean).length

  const exportChecklist = () => {
    const lines: string[] = [
      `EV Planner by ArchibongHQ — documents checklist`,
      model ? `Car: ${model.brand} ${model.model} ${model.trim} (${model.modelYearFrom})` : 'Car: (not selected)',
      `Generated: ${new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })} (Africa/Lagos)`,
      '',
    ]
    for (const [group, items] of Object.entries(DOCS)) {
      lines.push(`${group}:`)
      for (const item of items) lines.push(` [ ] ${item}`)
      lines.push('')
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ev-import-documents-checklist.txt'
    a.click()
    // Defer the revoke so the download completes first (immediate revoke
    // is known to abort it in Safari).
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-accent/30 bg-accent-soft p-4 ">
        <h2 className="font-semibold text-ink ">Import workflow — hard gates, no silent skips</h2>
        <p className="mt-1 text-sm">
          {doneCount} of {GATES.length} gates checked. Inventory moves fast, but the VIN check and the
          inspection still come before the balance is paid. {model ? `Working on: ${model.brand} ${model.model} ${model.trim}.` : 'Pick a car in the selector first — the checklist is generated per car.'}
        </p>
      </div>

      <ol className="relative space-y-3">
        <span aria-hidden="true" className="absolute bottom-6 left-[29px] top-6 w-0.5 bg-accent" />
        {GATES.map((g, i) => (
              <li key={g.step} className="relative rounded-xl border border-line bg-card p-4 pl-14 ">
                <span aria-hidden="true" className="absolute left-4 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold tabular-nums text-[#111827]">{i + 1}</span>
                <label htmlFor={`gate-${i}`} className="flex items-start gap-3">
                  <input id={`gate-${i}`} type="checkbox" checked={checked[i]} onChange={() => toggle(i)} className="mt-1 h-5 w-5 shrink-0" />
                    <span>
                      <span className="font-semibold">{g.step}</span>
                      <span className="mt-1 block text-sm text-secondary ">{g.detail}</span>
                      <span className="mt-1 block text-xs text-muted">Evidence: {g.evidence}</span>
                    </span>
                  </label>
                </li>
              ))}
        </ol>

        <section className="rounded-xl border border-line bg-card p-4 ">
          <h3 className="font-semibold">180-day export-compliance calculator</h3>
          <p className="mt-1 text-xs text-muted">{NOTICE_REF}. The check is on the first-registration date, not on mileage. This is not a ban.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label htmlFor="reg-date" className="block text-sm">
              <span className="font-medium">First registration date</span>
              <input id="reg-date" type="date" className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 " value={regDate} onChange={(e) => setRegDate(e.target.value)} />
              </label>
              <label htmlFor="app-date" className="block text-sm">
                <span className="font-medium">Export-licence application date</span>
                <input id="app-date" type="date" className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 " value={appDate} onChange={(e) => setAppDate(e.target.value)} />
                </label>
              </div>
              {compliance && (
                  <div className="mt-3 rounded-lg bg-page p-3 text-sm ">
                    <p>
                      <strong>{compliance.daysSinceRegistration} days</strong> since first registration —{' '}
                      {compliance.branch === 'normal' ? (
                          <span className="font-semibold text-good ">normal used-car export.</span>
                        ) : (
                          <span className="font-semibold text-amber-800 dark:text-amber-300">manufacturer confirmation letter required.</span>
                        )}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {compliance.checklist.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                    </ul>
                    <p className="mt-2 text-xs text-muted">
                      Timeline from reservation: {timeline.totalDays} ({timeline.shipDays}; clear {timeline.clearDays}).
                    </p>
                  </div>
                )}
            </section>

            <section className="rounded-xl border border-line bg-card p-4 ">
              <h3 className="font-semibold">Age-limit check — will this car clear?</h3>
              <p className="mt-1 text-xs text-muted">
                Sources disagree on the age limit (9 / 10 / 12 / 15 years across sources). The two
                2026 readings the planner can cite are EV24 (10 years — 2016 or newer in 2026) and
                Fenix Telematics (12 years, rates checked 8 Nov 2026).
              </p>
              <label htmlFor="model-year" className="mt-3 block text-sm">
                <span className="font-medium">Model year of the car you are buying</span>
                <input id="model-year"
                  type="number"
                  min={2000}
                  max={CURRENT_YEAR}
                  className="mt-1 min-h-11 w-full rounded-lg border border-line bg-card px-3 py-2.5 "
                  value={modelYear}
                  onChange={(e) => setModelYear(Number(e.target.value) || 2025)}
                />
              </label>
              <p
                className={`mt-3 rounded-lg p-3 text-sm ${
                  ageCheck.level === 'over'
                    ? 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                    : ageCheck.level === 'at-limit' || ageCheck.level === 'near'
                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'bg-page text-secondary'
                }`}
              >
                <strong>{ageCheck.ageYears} years old.</strong> {ageCheck.message}
              </p>
            </section>

            <section className="rounded-xl border border-line bg-card p-4 ">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">Documents checklist — generated per car</h3>
                <button type="button" onClick={exportChecklist} className="min-h-11 rounded-lg bg-accent px-3.5 text-sm font-medium text-[#111827] hover:brightness-95">
                  Download checklist (.txt)
                </button>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {Object.entries(DOCS).map(([group, items]) => (
                      <div key={group}>
                        <h4 className="text-sm font-semibold">{group}</h4>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-secondary ">
                          {items.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                        </ul>
                      </div>
                    ))}
              </div>
            </section>

            <section className="rounded-xl border border-line bg-card p-4 ">
              <h3 className="font-semibold">Marketplace safety — AutoCango vs Alibaba</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-secondary ">
                <li><strong>AutoCango:</strong> built for car export — filter inventory, reserve, arrange inspections, handle payments with a line-item price breakdown. Stops at EXW; freight is on top.</li>
                <li><strong>Alibaba:</strong> most sellers are middlemen. Filter for verified suppliers and insist on Alibaba Trade Assurance — do not compromise on this.</li>
                <li>Never pay off-platform. A seller who pushes you to USDT / bank transfer outside the platform is a red flag — even though USDT was used for a reserve on a platform, it is not a substitute for Trade Assurance on Alibaba.</li>
                <li>Fake storefronts: no verifiable business licence, prices far below every other listing for the same car, refusal to share a VIN before payment.</li>
              </ul>
            </section>

            <section className="rounded-xl border border-line bg-card p-4 ">
              <h3 className="font-semibold">Support plan — arrange it before the car leaves China</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-secondary ">
                <li>Remote diagnostics: a diagnostic tablet with the one-time software fee for full bidirectional controls on your brand (price to confirm at purchase — not published).</li>
                <li>A China-side shop agreement for remote diagnostics and parts shipping.</li>
                <li>A local service centre experienced with Chinese EVs — confirm the address and current status before relying on it; parts come from China and lead time is weeks.</li>
                <li>Order wear items (tyres, filters, wipers) with the car — no local high-voltage parts are stocked for most grey-import brands.</li>
              </ul>
            </section>
          </div>
        )
      }
