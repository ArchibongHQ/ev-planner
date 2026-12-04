// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import App from './App'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('EV Planner app', () => {
    let root: Root | null = null
    let container: HTMLDivElement

    const clickTab = (label: string) => {
      const buttons = Array.from(container.querySelectorAll('button'))
      const btn = buttons.find((b) => b.textContent === label)
      expect(btn, `tab button "${label}"`).toBeDefined()
      act(() => {
          btn!.click()
        })
    }

    // Re-render the app at a share-link URL (the beforeEach render is at '/').
    const renderWithUrl = (url: string) => {
      act(() => {
          root?.unmount()
        })
      window.history.replaceState(null, '', url)
      act(() => {
          root = createRoot(container)
          root!.render(<App />)
        })
    }

    beforeEach(() => {
        container = document.createElement('div')
        document.body.appendChild(container)
        window.history.replaceState(null, '', '/')
        act(() => {
            root = createRoot(container)
            root.render(<App />)
          })
      })

    afterEach(() => {
        act(() => {
            root?.unmount()
          })
        root = null
        container.remove()
      })

    it('renders the planner title and the 12-car default shortlist', () => {
        expect(container.textContent).toContain('EV Planner by ArchibongHQ')
        expect(container.textContent).toContain('Find your car')
        expect(container.querySelectorAll('button').length).toBeGreaterThan(0)
        // 12 default shortlist cards each have a "View car" button.
          const viewButtons = Array.from(container.querySelectorAll('button')).filter(
          (b) => b.textContent === 'View car',
        )
        expect(viewButtons).toHaveLength(12)
      })

    it('shows the G6 reference case in the shortlist', () => {
        expect(container.textContent).toContain('Reference case')
      })

    it('shows the duty warning and the IDEC swing on the landed-cost tab', () => {
        clickTab('Landed cost')
        expect(container.textContent).toContain('Duty is not a settled number')
        expect(container.textContent).toContain('The IDEC swing')
        // Worked example numbers are visible on the G6 default.
          expect(container.textContent).toContain('₦56.75m')
        expect(container.textContent).toContain('₦44.27m')
      })

    it("shows the hard don't-buy verdict for no home charging", () => {
        // Default charging life is solar-home; switch it to "No home charging yet".
          const select = container.querySelector('select')
        expect(select).toBeDefined()
        // The first select on the page is the charging-life picker in the select tab.
          act(() => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')!.set!
            setter.call(select, 'none-yet')
            select!.dispatchEvent(new Event('change', { bubbles: true }))
          })
        clickTab('Money')
        expect(container.textContent).toContain("Don't buy (yet)")
      })

    it('opening a car shows its detail page with the software scorecard', () => {
        const viewButtons = Array.from(container.querySelectorAll('button')).filter(
          (b) => b.textContent === 'View car',
        )
        act(() => {
            viewButtons[0].click()
          })
        expect(container.textContent).toContain('Software scorecard')
        expect(container.textContent).toContain('Range — cycles never mixed')
      })

    it('shows the telemetry strip with the G6 landed range on screen one', () => {
        expect(container.textContent).toContain('35 cars')
        expect(container.textContent).toContain('12 shortlist')
        expect(container.textContent).toContain('FX ₦1,384.06/$')
        expect(container.textContent).toContain('G6 landed ₦44.27m–₦56.75m')
      })

    it('primary action uses the amber accent with dark text and a 44px target', () => {
        const printBtn = Array.from(container.querySelectorAll('button')).find(
          (b) => b.textContent === 'Print / PDF',
        )
        expect(printBtn).toBeDefined()
        expect(printBtn!.className).toContain('bg-accent')
        expect(printBtn!.className).toContain('text-[#111827]')
        expect(printBtn!.className).toContain('min-h-11')
      })

    it('compare table marks the measured leader per row', () => {
        // First three checkboxes are the filters; the card Compare boxes follow.
        const boxes = Array.from(container.querySelectorAll('input[type="checkbox"]')) as HTMLElement[]
        expect(boxes.length).toBeGreaterThan(4)
        act(() => {
            boxes[3].click()
            boxes[4].click()
          })
        expect(container.textContent).toContain('Compare — 2 cars')
        expect(container.textContent).toContain('Lowest')
      })

    it('money tab shows no TCO for a car with no verified China price — never the G6 price', () => {
        renderWithUrl('/?tab=money&model=byd-song-plus-718')
        expect(container.textContent).toContain('No China price published for this car')
        expect(container.textContent).not.toContain('Scenario A — no IDEC')
        expect(container.textContent).not.toContain('Scenario B — with IDEC')
      })

    it('BYD official-network models get the buy verdict, not the no-service caution', () => {
        renderWithUrl('/?tab=money&model=byd-song-plus-718')
        expect(container.textContent).toContain('Worth buying — if the checks pass')
        expect(container.textContent).not.toContain('Buy with your eyes open')
      })

    it('landed-cost tab leaves the purchase price empty for a no-price car — no stale G6 price', () => {
        renderWithUrl('/?tab=landed&model=byd-song-plus-718')
        expect(container.textContent).toContain('No China price published for this car')
        expect(container.textContent).not.toContain('Scenario A —')
        const numbers = Array.from(container.querySelectorAll('input[type="number"]')) as HTMLInputElement[]
        // First number input is the purchase price; it must be empty, not $26,550.
        expect(numbers[0].value).toBe('')
      })

    it('freight slider reaches the 40 ft container range', () => {
        clickTab('Landed cost')
        const slider = container.querySelector('input[type="range"]') as HTMLInputElement
        expect(slider.getAttribute('max')).toBe('6800')
        expect(container.textContent).toContain('40 ft container $3,800–6,800')
      })

    it('selector range filter is labelled as a planning range, not monthly driving', () => {
        expect(container.textContent).toContain('Minimum Nigeria planning range (km)')
      })

    it('unknown share-link values fall back to the defaults, not an empty screen', () => {
        renderWithUrl('/?tab=xyz&model=nope&charging=bogus&powertrain=bogus')
        expect(container.textContent).toContain('Find your car')
        const viewButtons = Array.from(container.querySelectorAll('button')).filter(
          (b) => b.textContent === 'View car',
        )
        expect(viewButtons).toHaveLength(12)
      })
  })
