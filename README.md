# EV Planner by ArchibongHQ

Pick an electric car, work out what it really costs to bring it from China to
Nigeria — and whether it makes sense on your charging life.

One-page web app, mobile-first, light/dark. Once loaded, the loaded session works offline; a reload or return visit needs the network (no service worker yet). No
account, no tracking; all maths runs on your device.

## What it does

- **Select a car** — 12-model default shortlist (33 cars in the full catalogue,
  all brands including Tesla), filtered by budget, seats, body, clearance,
  range, English and powertrain. BEVs are ranked with BEVs only; hybrids and
  range-extenders are a separate filter. Compare up to 3 cars side by side.
- **Car pages** — range by cycle (CLTC / WLTP / Nigeria planning range, never
  mixed), battery and chemistry guidance, clearance as a sourced range,
  charging (GB/T vs CCS2 vs NACS), software scorecard, app / master-account
  note, Nigeria verdict and flags, prices with source and date.
- **Landed cost** — China price → China-side fees → freight → insurance → CIF
  → three duty scenarios → port / clearing / registration → landed on the road.
  The 2025 XPeng G6 worked example reproduces exactly: CIF $28,945,
  Scenario A $41,002 ≈ ₦56.75m, Scenario B $31,989 ≈ ₦44.27m.
- **Import workflow** — hard gates (shortlist → VIN check → reserve → PPI →
  master-account transfer before shipping → ship → clear → register), a
  180-day export-compliance calculator, a per-car documents checklist export,
  and a marketplace safety check (AutoCango vs Alibaba).
- **Charging & solar** — GB/T home wallbox planner (on-board-charger cap),
  solar sizing per 1,000 km/month (~1.8 kWp worst-month), day/night split,
  charging-mix slider, cost/km table, and a dated Lagos / Abuja public-charging
  directory (“confirm before you go” — no live availability anywhere).
- **Money** — saving and payback vs the **replacement** car (never vs a
  paid-off old car alone), both duty scenarios, insurance, wallbox, tyres,
  degradation (~2.3%/yr), resale sensitivity — and a hard **“Don’t buy (yet)”**
  verdict where it applies.
- **Prices** — every price with source, range and last-checked date, plus
  re-check links. **Share** — state in URL params; **Print / PDF** — the
  browser print flow.

## Duty — read this first

No single agreed EV duty figure exists in public sources (4 Dec 2026). The
planner always shows three scenarios side by side, with no default
highlighted:

- **A — No IDEC:** 20% duty + 0% NAC levy (EVs from 1 Jul 2026) + 7%
  surcharge + 0.5% ETLS + 1% CISS + 7.5% VAT ≈ 39.6% of CIF.
- **B — With IDEC:** 0% duty + 0% VAT with an Import Duty Exemption
  Certificate from the Federal Ministry of Finance. Whether surcharge / ETLS /
  CISS still apply is unconfirmed — the low end is shown separately. Apply for
  the IDEC **before** shipping.
- **C — Older guide stack** (comparison only, stale on the levy).

Verify the stack with Nigeria Customs or a licensed clearing agent before
committing money. Nothing here is a quote, legal advice or customs advice.

## The 180-day rule

Under Notice 商贸函〔2025〕648号 (11 Nov 2025, effective 1 Jan 2026), a car
registered under 180 days before the export-licence application needs a
manufacturer-issued, sealed after-sales confirmation letter naming the
destination, the VIN and the service outlet. At 180 days or more it exports
normally. The check is on the first-registration date, not on mileage. This is
not a ban.

## Method notes

- **Range cycles are never mixed.** CLTC is most optimistic, WLTP the export
  figure, EPA most conservative (WLTP ≈ 0.82 × CLTC). The “Nigeria planning
  range” is a labelled model (WLTP × 0.85 mixed use, × 0.72 motorway), not a
  measurement — no Nigeria real-world range dataset exists.
- **Clearance is a sourced range**, never a false single figure — sources
  disagree on several models.
- **Cost/km** (1,000 km basis): solar marginal ₦0 · solar levelised ₦21–29 ·
  Band A ₦31–36 · public AC ₦45 · NNPC ₦60 · public DC ₦75 · petrol
  (30 mpg) ₦93–105. Public-DC charging saves only ~20–28% vs a petrol car.
- **Payback honesty:** fuel saving of ~₦1.12m/yr on solar never repays a
  ₦36–48m outlay vs a paid-off old car (32–43 years). The case only works vs
  a replacement car, and the IDEC is the difference between winning and
  losing on total cost.
- **Prices** were refreshed 4 Dec 2026 and carry source + date everywhere.
  Nigeria guide prices disagree by ₦10–27m for the same model — ranges are
  shown, never a single figure as a quote. Prices are re-checked quarterly as
  a standing job.

## Development

```sh
npm install
npm test        # vitest
npm run build   # tsc + vite build
npm run lint    # oxlint
npm run dev     # local dev server
```

Engines live in `src/engine/` as pure functions with zero UI imports
(`landedCost`, `charging`, `selection`, `import180`, `money`) and are covered
by unit tests, including the G6 landed-cost reproduction, the 1,000 km →
~1.8 kWp solar check, the 180-day boundary (179 vs 180 days), and the selector
rules (Deepal China-spec excluded from native-English-only, EREV never ranked
on BEV range, low-clearance flagged, no-home-charging → “Don’t buy (yet)”).

Data lives in `src/data/` as JSON (`models`, `brands`, `prices`,
`dutyScenarios`, `charging`, `tariffs`), each row carrying source,
last-checked date and a confidence badge.

## Deploy

Static site — deploy the `dist/` output on any static host. The repository is
push-only; there is no CI deploy workflow (the host of choice is the Space,
not GitHub Pages).

## Sources

- China list prices and specs: XPeng guidance price (checked 6 Nov 2026,
  re-checked 4 Dec 2026), Inside China Auto, CnEVPost, AutoCango listings.
- Nigeria guide prices: ChineseCars.ng (Aug 2026), Carlots.ng, Travo.ng,
  CCarPrice.ng (Jul 2026), Lagos guides (Dec 2026).
- Duty / IDEC: Nigeria Customs Service guidelines via the Federal Ministry of
  Finance, reported 31 Jul 2026 (PRNigeria) and 11 Aug 2026 (electrive);
  Craveuo import guide (updated 27 Oct 2026); IPAS duty stack.
- Charging directory and running costs: Qoray Mobility, NNPC (NAN, 10 Sep
  2026), Voltari, Fenix Telematics (checked 30 Oct 2026).
- Tariffs: NERC MYTO Sep 2026 (Band A ₦209.50/kWh ex-VAT); fuel prices
  NNPC Abuja ₦1,190/L (1 Dec 2026), national average ₦1,341/L (4 Dec 2026).
- Battery degradation: Geotab 2026 study (22,700+ vehicles, ~2.3%/yr).
- FX: CBN/NFEM official ₦1,384.06/$ (close 3 Dec 2026); parallel ~₦1,467.

## Licence

MIT — Copyright (c) 2026 Peter Archibong. See LICENSE.
