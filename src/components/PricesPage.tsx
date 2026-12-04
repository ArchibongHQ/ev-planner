import pricesData from '../data/prices.json'
import { fmtNgn } from '../lib/format'

export default function PricesPage() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-card p-4 ">
        <h2 className="font-semibold">Prices — with source and date, never a quote</h2>
        <p className="mt-1 text-sm text-secondary ">{pricesData.note}</p>
        <p className="mt-1 text-xs text-muted">
          FX: ₦{pricesData.fx.usdNgn.toLocaleString('en-NG')}/$ official ({pricesData.fx.date}), parallel ~₦{pricesData.fx.parallelUsdNgn.toLocaleString('en-NG')}. {pricesData.fx.note}
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-card ">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-left text-muted">
              <th className="px-4 py-2">Item</th>
              <th className="px-4 py-2 text-right">Price</th>
              <th className="px-4 py-2">Source · date</th>
            </tr>
          </thead>
          <tbody>
            {pricesData.prices.map((p) => (
                  <tr key={p.item} className="border-b border-line last:border-0 ">
                    <td className="px-4 py-2">{p.item}</td>
                    <td className="px-4 py-2 text-right font-medium">
                      {p.priceNgnHigh !== null && p.priceNgnHigh !== undefined
                        ? `${fmtNgn(p.priceNgn)} – ${fmtNgn(p.priceNgnHigh)}`
                        : fmtNgn(p.priceNgn)}
                      {p.priceUsd !== null && p.priceUsd !== undefined ? ` ($${p.priceUsd.toLocaleString('en-US')})` : ''}
                    </td>
                    <td className="px-4 py-2 text-xs text-muted">{p.source} · {p.date}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border border-line bg-card p-4 ">
        <h3 className="font-semibold">Re-check a price</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {pricesData.recheckLinks.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-link hover:underline ">
                    {l.label}
                  </a>
                </li>
              ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          Prices are re-checked quarterly as a standing job, with last-checked dates visible in the app.
            Single-source and not-verified rows carry a lower-confidence badge on the car page.
        </p>
      </div>
    </div>
  )
}
