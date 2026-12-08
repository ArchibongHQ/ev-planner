import { brandInitials } from '../lib/format'

/**
 * Brand-initial tile — the per-car visual anchor (audit #28).
 * Text monogram only: the first two letters of the brand, in a consistent
 * 44×44 tile. It is the fallback wherever a car photo is missing or fails
 * to load (see CarPhoto) — no invented photos, no brand artwork.
 */
export default function BrandTile({ brand }: { brand: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-raised text-sm font-semibold tracking-wide text-ink"
    >
      {brandInitials(brand)}
    </span>
  )
}
