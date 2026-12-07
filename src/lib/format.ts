export function fmtNgn(n: number): string {
  return `₦${Math.round(n).toLocaleString('en-NG')}`
}

/** Compact millions, e.g. ₦56.75m */
export function fmtNgnM(n: number): string {
  return `₦${(n / 1_000_000).toFixed(2)}m`
}

export function fmtUsd(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`
}

export function fmtKm(n: number): string {
  return `${Math.round(n).toLocaleString('en-NG')} km`
}

export function fmtKwh(n: number): string {
  return `${n.toFixed(1)} kWh`
}

/** First two letters of a brand, for the text-monogram tile (audit #28). */
export function brandInitials(brand: string): string {
  return brand.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()
}

export function fmtHours(n: number): string {
  if (!Number.isFinite(n)) return '—'
  if (n < 1) return `${Math.round(n * 60)} min`
  return `${n.toFixed(1)} h`
}
