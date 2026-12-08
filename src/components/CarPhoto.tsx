import { useState } from 'react'
import type { EvModel } from '../engine/selection'
import { carPhoto } from '../data/carPhotos'
import BrandTile from './BrandTile'

/**
 * Car photo — the per-car visual anchor (audit #28, now with real photos).
 * Shows the model's freely-licensed photo from public/cars/, lazy-loaded,
 * with brand + model + trim as alt text. When a model has no photo, or the
 * photo fails to load, the brand-initial tile is the fallback — a card is
 * never left imageless and never shows a broken image.
 */
export default function CarPhoto({ model, className }: { model: EvModel; className: string }) {
  const [failed, setFailed] = useState(false)
  const photo = carPhoto(model.id)
  if (!photo || failed) {
    return (
      <div aria-hidden="true" className={`flex items-center justify-center rounded-lg bg-raised ${className}`}>
        <BrandTile brand={model.brand} />
      </div>
    )
  }
  return (
    <img
      src={`./cars/${photo.file}`}
      alt={`${model.brand} ${model.model} ${model.trim}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`rounded-lg object-cover ${className}`}
    />
  )
}
