import { useState } from 'react'
import type { EvModel } from '../engine/selection'
import { carPhoto } from '../data/carPhotos'
import BrandTile from './BrandTile'

/**
 * Car photo — the per-car visual anchor (audit #28, now with real photos).
 * Shows the model's freely-licensed photo from public/cars/, lazy-loaded.
 * The credit line under the photo is part of the component, not an
 * afterthought: 30 of the 35 photos are CC BY / CC BY-SA, which require
 * attribution to the author wherever the photo is shown, so the author
 * and licence are printed under every photo. The photo itself links to
 * its Commons file page (the Wikipedia pattern) — the whole photo is the
 * tap target, so the small caption text is never a link of its own.
 * When a model has no photo, or the photo fails to load, the brand-initial
 * tile is the fallback — a card is never left imageless and never shows a
 * broken image. The alt is empty on purpose: the card/detail heading next
 * to the photo already names the car, so a spoken alt would repeat it.
 */
export default function CarPhoto({ model, size }: { model: EvModel; size: 'card' | 'detail' }) {
  const [failed, setFailed] = useState(false)
  // A failed photo for one model must not stick when the model changes.
  // Reset during render (the documented adjusting-state pattern), not in
  // an effect, so no extra render is scheduled.
  const [prevModelId, setPrevModelId] = useState(model.id)
  if (prevModelId !== model.id) {
    setPrevModelId(model.id)
    setFailed(false)
  }
  const photo = carPhoto(model.id)
  const imgClass = size === 'card' ? 'h-44 w-full' : 'h-56 w-full'
  if (!photo || failed) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center rounded-lg bg-raised ${imgClass} ${size === 'card' ? 'mb-3' : ''}`}
      >
        <BrandTile brand={model.brand} />
      </div>
    )
  }
  return (
    <figure className={size === 'card' ? 'mb-3' : ''}>
      <a
        href={photo.source}
        target="_blank"
        rel="noreferrer"
        aria-label={`Photo source on Wikimedia Commons: ${photo.author}, ${photo.licence}`}
        className="block"
      >
        <img
          src={`./cars/${photo.file}`}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className={`rounded-lg object-cover ${imgClass}`}
        />
      </a>
      <figcaption className="mt-1 text-xs text-muted">
        Photo: {photo.author} · {photo.licence} · via Wikimedia Commons
      </figcaption>
    </figure>
  )
}
