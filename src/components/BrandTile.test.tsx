// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import BrandTile from './BrandTile'
import { brandInitials } from '../lib/format'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('brandInitials', () => {
  it('takes the first two letters of a single-word brand', () => {
    expect(brandInitials('BYD')).toBe('BY')
    expect(brandInitials('XPeng')).toBe('XP')
    expect(brandInitials('Tesla')).toBe('TE')
  })

  it('strips non-letters before taking initials', () => {
    expect(brandInitials('Leapmotor')).toBe('LE')
  })
})

describe('BrandTile', () => {
  it('renders the brand initials as a text monogram, no image', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    act(() => {
      root.render(<BrandTile brand="XPeng" />)
    })
    expect(container.textContent).toBe('XP')
    expect(container.querySelector('img')).toBeNull()
    act(() => {
      root.unmount()
    })
    container.remove()
  })
})
