// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import CarPhoto from './CarPhoto'
import type { EvModel } from '../engine/selection'
import models from '../data/models.json'
import { CAR_PHOTOS } from '../data/carPhotos'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(model: EvModel) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => {
    root.render(<CarPhoto model={model} size="card" />)
  })
  return { container, root }
}

function unmount(container: HTMLElement, root: ReturnType<typeof createRoot>) {
  act(() => {
    root.unmount()
  })
  container.remove()
}

describe('CarPhoto', () => {
  it('renders every model photo with the mapped src, empty alt, and a credit line', () => {
    // The heading next to the photo already names the car, so the alt is
    // empty on purpose; the credit line carries the author + licence.
    for (const model of models as unknown as EvModel[]) {
      const photo = CAR_PHOTOS[model.id]
      expect(photo, `missing photo entry for ${model.id}`).toBeDefined()
      const { container, root } = render(model)
      const img = container.querySelector('img')
      expect(img, `no img for ${model.id}`).not.toBeNull()
      expect(img!.getAttribute('src')).toBe(`./cars/${photo!.file}`)
      expect(img!.getAttribute('alt')).toBe('')
      expect(img!.getAttribute('loading')).toBe('lazy')
      const credit = container.querySelector('figcaption')
      expect(credit, `no credit line for ${model.id}`).not.toBeNull()
      expect(credit!.textContent).toContain(photo!.author)
      expect(credit!.textContent).toContain(photo!.licence)
      expect(credit!.querySelector('a')).toBeNull()
      const link = container.querySelector('figure > a')
      expect(link, `no photo source link for ${model.id}`).not.toBeNull()
      expect(link!.getAttribute('href')).toBe(photo!.source)
      unmount(container, root)
    }
  })

  it('falls back to the brand tile when the photo fails to load', () => {
    const model = models[0] as unknown as EvModel
    const { container, root } = render(model)
    const img = container.querySelector('img')!
    act(() => {
      img.dispatchEvent(new Event('error'))
    })
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toBe('BY')
    unmount(container, root)
  })

  it('shows the new model photo after a failed photo and a model change', () => {
    const first = models[0] as unknown as EvModel
    const second = models[1] as unknown as EvModel
    const { container, root } = render(first)
    act(() => {
      container.querySelector('img')!.dispatchEvent(new Event('error'))
    })
    expect(container.querySelector('img')).toBeNull()
    act(() => {
      root.render(<CarPhoto model={second} size="card" />)
    })
    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    expect(img!.getAttribute('src')).toBe(`./cars/${CAR_PHOTOS[second.id].file}`)
    unmount(container, root)
  })

  it('renders the brand tile for a model with no photo', () => {
    const model = { ...(models[0] as unknown as EvModel), id: 'unlisted-model' }
    const { container, root } = render(model)
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toBe('BY')
    unmount(container, root)
  })
})
