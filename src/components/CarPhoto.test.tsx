// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import CarPhoto from './CarPhoto'
import type { EvModel } from '../engine/selection'
import models from '../data/models.json'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(model: EvModel) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => {
    root.render(<CarPhoto model={model} className="h-44 w-full" />)
  })
  return { container, root }
}

describe('CarPhoto', () => {
  it('renders the model photo with brand, model, and trim as alt text', () => {
    const model = models[0] as unknown as EvModel
    const { container, root } = render(model)
    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    expect(img!.getAttribute('src')).toBe('./cars/byd-atto3-6048.jpg')
    expect(img!.getAttribute('alt')).toBe('BYD Atto 3 Extended Range 60.48 kWh')
    expect(img!.getAttribute('loading')).toBe('lazy')
    act(() => {
      root.unmount()
    })
    container.remove()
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
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders the brand tile for a model with no photo', () => {
    const model = { ...(models[0] as unknown as EvModel), id: 'unlisted-model' }
    const { container, root } = render(model)
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toBe('BY')
    act(() => {
      root.unmount()
    })
    container.remove()
  })
})
