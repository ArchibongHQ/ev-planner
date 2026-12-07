import { brandInitials } from '../lib/format'

/**
 * Brand-initial tile — the per-car visual anchor (audit #28).
 * Text monogram only: the first two letters of the brand, in a consistent
 * 44×44 tile. No invented photos, no brand artwork — the cards stay
 * text-only by design, and the tile is what tells them apart at a glance.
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
