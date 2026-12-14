# EV Planner

**EV Planner is a web application to help Nigerians considering an imported electric car work out the full landed cost, charging setup and running cost before buying with duty scenarios, gate-by-gate import steps and an honest "don't buy yet" verdict when the numbers fail.**

**Status:** active · version 1.0.0 · one-page web app, mobile-first, light/dark. No account, no tracking; all maths runs on your device. Once loaded, the loaded session works offline; a reload or return visit needs the network (no service worker yet).

**Try it locally:**

```sh
npm install
npm run dev
```

Then open the local address Vite prints. No key, account or payment is needed.

> **Honesty line:** duty is shown as three scenarios because no single agreed EV duty figure exists in public sources. Nothing here is a quote, legal advice or customs advice — verify with Nigeria Customs or a licensed clearing agent before committing money.

## Contents

- [What It Does](#what-it-does) · [Why I Built It](#why-i-built-it) · [Workflow](#workflow) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Standard Procedure](#standard-procedure) · [Configuration, Privacy and Safety](#configuration-privacy-and-safety) · [Duty — Read This First](#duty--read-this-first) · [The 180-Day Rule](#the-180-day-rule) · [Method Notes](#method-notes) · [Repository Map](#repository-map) · [Development](#development) · [Status and Roadmap](#status-and-roadmap) · [Contributing](#contributing) · [Legal](#legal) · [Licence](#licence)

## What It Does

- **Select a car** — 12-model default shortlist (35 cars in the full catalogue, all brands including Tesla), filtered by budget, seats, body, clearance, range, English and powertrain. BEVs are ranked with BEVs only; hybrids and range-extenders are a separate filter. Compare up to 3 cars side by side.
- **Car pages** — range by cycle (CLTC / WLTP / Nigeria planning range, never mixed), battery and chemistry guidance, clearance as a sourced range, charging (GB/T vs CCS2 vs NACS), software scorecard, app / master-account note, Nigeria verdict and flags, prices with source and date.
- **Landed cost** — China price → China-side fees → freight → insurance → CIF → three duty scenarios → port / clearing / registration → landed on the road. The 2025 XPeng G6 worked example reproduces exactly: CIF $28,945, Scenario A $41,002 ≈ ₦56.75m, Scenario B $31,989 ≈ ₦44.27m.
- **Import workflow** — hard gates (shortlist → VIN check → reserve → PPI → master-account transfer before shipping → ship → clear → register), a 180-day export-compliance calculator, a per-car documents checklist export, and a marketplace safety check (AutoCango vs Alibaba).
- **Charging & solar** — GB/T home wallbox planner (on-board-charger cap), solar sizing per 1,000 km/month (~1.8 kWp worst-month), day/night split, charging-mix slider, cost/km table, and a dated Lagos / Abuja public-charging directory (“confirm before you go” — no live availability anywhere).
- **Money** — saving and payback vs the **replacement** car (never vs a paid-off old car alone), both duty scenarios, insurance, wallbox, tyres, degradation (~2.3%/yr), resale sensitivity — and a hard **“Don’t buy (yet)”** verdict where it applies.
- **Prices** — every price with source, range and last-checked date, plus re-check links. **Share** — state in URL params. **Print / PDF** — the browser print flow.

**What it deliberately does not do:** it does not quote a single duty figure, show live charger availability, take payment, create accounts, or replace a clearing agent, an inspection, or customs advice.

**Who it is for:** a buyer in Nigeria weighing a China-import EV against the car they would otherwise buy. If you are buying locally with duty already paid, or you need a binding landed quote, a licensed clearing agent is the right tool, not this planner.

## Why I Built It

**Problem.** The sticker price in China is the smallest part of the decision. Duty treatment is disputed in public sources, range figures mix incompatible test cycles, clearance figures disagree between sources, and Nigeria guide prices for the same model can differ by ₦10–27m. A buyer comparing a China price with a Lagos price is comparing two different things.

**Decisions.**

1. **Three duty scenarios, none highlighted** — instead of picking one figure and hiding the dispute. The rejected alternative (one “best estimate”) would look cleaner and mislead exactly where the money is.
2. **Range cycles never mixed** — CLTC, WLTP and a labelled Nigeria planning range sit side by side, instead of one converted number presented as fact.
3. **Payback measured against the replacement car** — fuel saving of ~₦1.12m/yr on solar never repays a ₦36–48m outlay against a paid-off old car (32–43 years). The honest comparison is the car you would buy instead, and the planner says “Don’t buy (yet)” where that is the answer.
4. **Every price carries source, range and date** — a single figure would be a false quote; ranges show the disagreement instead of hiding it.
5. **All maths on the device, no account, no tracking** — the inputs are a household's budget and driving life; they never need to leave the browser.

**Outcome.** A working planner covering selection, landed cost, import gates, charging and solar sizing, and money — with the worked XPeng G6 example reproducing exactly and prices refreshed 4 Dec 2026. No user or outcome numbers are claimed here because none are measured.

**What is next.** Prices are re-checked quarterly as a standing job. Known limits are stated in the app: no service worker yet, no live charger availability, and duty scenarios that must be re-verified before money moves.

## Workflow

```mermaid
flowchart LR
  A[Shortlist a car] --> B[Landed cost: 3 duty scenarios]
  B --> C[Import gates: VIN, reserve, PPI]
  C --> D[Master-account transfer before shipping]
  D --> E[Ship, clear, register]
  A --> F[Charging and solar plan]
  F --> G[Money: payback vs replacement car]
  G --> H{Verdict}
  H -->|Makes sense| C
  H -->|Don't buy yet| I[Stop, with reasons shown]
```

In words: shortlist → landed cost under all three duty scenarios → charging/solar plan → money verdict against the replacement car → only then the import gates, in order, with the master-account transfer before shipping as a hard gate.

## Architecture

| Part | What it owns |
|---|---|
| `src/engine/` | Pure-function maths with zero UI imports: `landedCost`, `charging`, `selection`, `import180`, `money`, `software` |
| `src/data/` | JSON catalogues (`models`, `brands`, `prices`, `dutyScenarios`, `charging`, `tariffs`, car photos); each row carries source, last-checked date and a confidence badge |
| `src/components/` | The tabs and pages: selector, car detail, landed cost, workflow, charging, money, prices |
| `src/lib/` | Formatting and share-state (URL params) helpers |
| `scripts/` | Build-output checks, including that the built site ships all 35 car photos |

Stack: React 19 + TypeScript + Vite + Tailwind CSS 4, tested with Vitest, linted with oxlint. Data enters as dated, sourced JSON in the repo; nothing is fetched from a tracking backend, and your inputs stay in your browser (share state lives in the URL you choose to copy).

**Principles, and where they are enforced:**

- Range cycles are never mixed — separate fields and labels in the data and car pages.
- A worked example must reproduce exactly — the XPeng G6 landed-cost test in the engine suite.
- “Don’t buy (yet)” is a first-class verdict — selector and money rules, covered by tests (for example, no home charging → “Don’t buy (yet)”).
- Prices are ranges with dates, never quotes — the prices data carries source and last-checked date per row.

## Quick Start

Prerequisites: Node.js with npm (the versions your Vite 8 toolchain supports).

```sh
npm install
npm run dev
```

Open the local address Vite prints. To verify a checkout:

```sh
npm test        # vitest
npm run build   # tsc + vite build
npm run lint    # oxlint
```

First likely failure: an old Node.js version that Vite 8 does not support — upgrade Node, delete `node_modules`, and run `npm install` again.

## Standard Procedure

1. Set budget, seats, body, clearance, range, English and powertrain filters; compare up to 3 cars.
2. Open the car page and read the Nigeria verdict and flags before the price.
3. Run landed cost and read all three duty scenarios — do not plan on the cheapest until IDEC eligibility is confirmed.
4. Plan charging: home wallbox first, solar sizing per 1,000 km/month, then the public-charging directory with “confirm before you go”.
5. Read the money verdict against the replacement car. If it says “Don’t buy (yet)”, stop there.
6. Only then follow the import gates in order, and export the per-car documents checklist.

## Configuration, Privacy and Safety

- **Configuration:** none required. There are no API keys and no environment variables to set.
- **Privacy:** no account and no tracking; all maths runs on your device. Share links encode your selections in URL parameters — anyone with the link sees those selections, so share deliberately.
- **Safety:** the planner never books, pays, reserves or contacts a seller. The import workflow is a checklist with hard gates, not a transaction. Duty, prices and charger listings are dated planning inputs, not quotes — re-verify each before committing money.

## Duty — Read This First

No single agreed EV duty figure exists in public sources (4 Dec 2026). The planner always shows three scenarios side by side, with no default highlighted:

- **A — No IDEC:** 20% duty + 0% NAC levy (EVs from 1 Jul 2026) + 7% surcharge + 0.5% ETLS + 1% CISS + 7.5% VAT ≈ 39.6% of CIF.
- **B — With IDEC:** 0% duty + 0% VAT with an Import Duty Exemption Certificate from the Federal Ministry of Finance. Whether surcharge / ETLS / CISS still apply is unconfirmed — the low end is shown separately. Apply for the IDEC **before** shipping.
- **C — Older guide stack** (comparison only, stale on the levy).

Verify the stack with Nigeria Customs or a licensed clearing agent before committing money. Nothing here is a quote, legal advice or customs advice.

## The 180-Day Rule

Under Notice 商贸函〔2025〕648号 (11 Nov 2025, effective 1 Jan 2026), a car registered under 180 days before the export-licence application needs a manufacturer-issued, sealed after-sales confirmation letter naming the destination, the VIN and the service outlet. At 180 days or more it exports normally. The check is on the first-registration date, not on mileage. This is not a ban.

## Method Notes

- **Range cycles are never mixed.** CLTC is most optimistic, WLTP the export figure, EPA most conservative (WLTP ≈ 0.82 × CLTC). The “Nigeria planning range” is a labelled model (WLTP × 0.85 mixed use, × 0.72 motorway), not a measurement — no Nigeria real-world range dataset exists.
- **Clearance is a sourced range**, never a false single figure — sources disagree on several models.
- **Cost/km** (1,000 km basis): solar marginal ₦0 · solar levelised ₦21–29 · Band A ₦31–36 · public AC ₦45 · NNPC ₦60 · public DC ₦75 · petrol (30 mpg) ₦93–105. Public-DC charging saves only ~20–28% vs a petrol car.
- **Payback honesty:** fuel saving of ~₦1.12m/yr on solar never repays a ₦36–48m outlay vs a paid-off old car (32–43 years). The case only works vs a replacement car, and the IDEC is the difference between winning and losing on total cost.
- **Prices** were refreshed 4 Dec 2026 and carry source + date everywhere. Nigeria guide prices disagree by ₦10–27m for the same model — ranges are shown, never a single figure as a quote. Prices are re-checked quarterly as a standing job.

## Repository Map

| Path | Contents |
|---|---|
| `src/engine/` | Pure maths engines and their unit tests |
| `src/data/` | Sourced, dated JSON catalogues and data tests |
| `src/components/` | Selector, car detail, and the landed-cost / workflow / charging / money / prices surfaces |
| `src/lib/` | Formatting and share-link helpers |
| `public/` | Static assets, including car photos with attribution |
| `scripts/` | Build-output checks |
| `docs/` | Supporting documents |
| `index.html`, `vite.config.ts` | App entry and build configuration |

## Development

```sh
npm install
npm test        # vitest
npm run build   # tsc + vite build
npm run lint    # oxlint
npm run dev     # local dev server
```

Engines live in `src/engine/` as pure functions with zero UI imports (`landedCost`, `charging`, `selection`, `import180`, `money`) and are covered by unit tests, including the G6 landed-cost reproduction, the 1,000 km → ~1.8 kWp solar check, the 180-day boundary (179 vs 180 days), and the selector rules (Deepal China-spec excluded from native-English-only, EREV never ranked on BEV range, low-clearance flagged, no-home-charging → “Don’t buy (yet)”).

Static site — deploy the `dist/` output on any static host. The repository is push-only; there is no CI deploy workflow.

## Status and Roadmap

| Item | State |
|---|---|
| Version | 1.0.0 |
| State | Active |
| Prices last refreshed | 4 Dec 2026; re-checked quarterly |
| Offline | Loaded session works offline; reload needs network (no service worker yet) |
| Live charger availability | Not shown anywhere, by design |

Roadmap intentions, not promises: a service worker for return-visit offline use, and the quarterly price re-checks. Duty scenarios will be updated when an agreed public figure exists.

## Contributing

Bug reports and corrections are welcome, especially dated price or duty sources that disagree with the data here — include the source and the date you checked it. For code changes: open an issue first for anything large, keep engine maths in pure functions with tests, and never mix range cycles or present a price without source and date.

## Legal

Car photos are shown with attribution and linked to their sources. Prices, duty scenarios and charger listings are planning information from the sources below, not quotes or advice. Brand and model names belong to their owners; this planner is not affiliated with any car maker, marketplace or charging network named in it.

## Sources

- China list prices and specs: XPeng guidance price (checked 6 Nov 2026, re-checked 4 Dec 2026), Inside China Auto, CnEVPost, AutoCango listings.
- Nigeria guide prices: ChineseCars.ng (Aug 2026), Carlots.ng, Travo.ng, CCarPrice.ng (Jul 2026), Lagos guides (Dec 2026).
- Duty / IDEC: Nigeria Customs Service guidelines via the Federal Ministry of Finance, reported 31 Jul 2026 (PRNigeria) and 11 Aug 2026 (electrive); Craveuo import guide (updated 27 Oct 2026); IPAS duty stack.
- Charging directory and running costs: Qoray Mobility, NNPC (NAN, 10 Sep 2026), Voltari, Fenix Telematics (checked 30 Oct 2026).
- Tariffs: NERC MYTO Sep 2026 (Band A ₦209.50/kWh ex-VAT); fuel prices NNPC Abuja ₦1,190/L (1 Dec 2026), national average ₦1,341/L (4 Dec 2026).
- Battery degradation: Geotab 2026 study (22,700+ vehicles, ~2.3%/yr).
- FX: CBN/NFEM official ₦1,384.06/$ (close 3 Dec 2026); parallel ~₦1,467.

## Licence

MIT. You may use, copy, modify and distribute this software under the terms in [LICENSE](LICENSE).

Maintained by Peter Archibong (ArchibongHQ).

If this saved you time, a star helps others find it.
