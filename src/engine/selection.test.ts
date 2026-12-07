import { describe, expect, it } from 'vitest'
import models from '../data/models.json'
import {
  buyVerdict,
  clearanceDisagrees,
  clearanceLabel,
  clearanceRange,
  filterModels,
  nigeriaPlanningRange,
  type EvModel,
} from './selection'

const all = models as unknown as EvModel[]

describe('selection engine (plan §1.5, §4)', () => {
  it('default shortlist is 12 models, YU7 is watchlist only', () => {
    const defaults = filterModels(all, { showAll: false, powertrain: 'BEV' })
    expect(defaults).toHaveLength(12)
    expect(defaults.map((d) => d.model.id)).not.toContain('xiaomi-yu7-std')
    // YU7 is a BEV watchlist row: it appears only in the full catalogue
    // with the watchlist included.
    // Pro and Max are watchlist-only, so the no-watchlist count is unchanged.
    const fullNoWatchlist = filterModels(all, { showAll: true, powertrain: 'BEV' })
    expect(fullNoWatchlist).toHaveLength(31)
    const fullWithWatchlist = filterModels(all, { showAll: true, powertrain: 'BEV', includeWatchlist: true })
    expect(fullWithWatchlist).toHaveLength(34)
    expect(fullWithWatchlist.map((d) => d.model.id)).toContain('xiaomi-yu7-std')
    expect(fullWithWatchlist.map((d) => d.model.id)).toContain('xiaomi-yu7-pro')
    expect(fullWithWatchlist.map((d) => d.model.id)).toContain('xiaomi-yu7-max')
  })

  it('native-English-only excludes Deepal China-spec', () => {
    const englishOnly = filterModels(all, { showAll: true, powertrain: 'BEV', englishNativeOnly: true })
    expect(englishOnly.map((d) => d.model.id)).not.toContain('deepal-s07-7997')
    expect(englishOnly.every((d) => d.model.englishNative === 'yes')).toBe(true)
  })

  it('EREV is never ranked on a BEV range', () => {
    const bev = filterModels(all, { showAll: true, powertrain: 'BEV' })
    expect(bev.map((d) => d.model.id)).not.toContain('li-l6-erev')
    const erev = filterModels(all, { showAll: true, powertrain: 'EREV' })
    expect(erev).toHaveLength(1)
    expect(erev[0].model.id).toBe('li-l6-erev')
  })

  it('low-clearance cars are flagged, not silently dropped, for rough roads', () => {
    const rough = filterModels(all, { showAll: true, powertrain: 'BEV', minClearanceMm: 160 })
    const mona = rough.find((d) => d.model.id === 'xpeng-mona-m03-622')
    expect(mona).toBeDefined()
    expect(mona!.flags.join(' ')).toMatch(/122 mm/)
    const g6 = rough.find((d) => d.model.id === 'xpeng-g6-685')
    expect(g6!.flags.join(' ')).not.toMatch(/below your/)
  })

  it('budget filter uses the Nigeria guide low price', () => {
    const cheap = filterModels(all, { showAll: false, powertrain: 'BEV', budgetNgnMax: 25000000 })
    // Geely EX5 has no Nigeria guide price, so the China price converted
    // at the stated FX (₦22.4m) is the entry price — it belongs here too.
    expect(cheap.map((d) => d.model.id)).toEqual(['byd-seagull-3888', 'byd-dolphin-6048', 'geely-ex5-6022'])
  })

  it('Nigeria planning range is a labelled model: mixed WLTP × 0.85, motorway × 0.72', () => {
    const g6 = all.find((m) => m.id === 'xpeng-g6-685')!
    expect(nigeriaPlanningRange(g6, 'mixed')).toBe(435) // 512 WLTP est × 0.85
    expect(nigeriaPlanningRange(g6, 'motorway')).toBe(369) // 512 × 0.72
  })

  it('clearance is shown as a sourced range, never a false single figure', () => {
    const g6 = all.find((m) => m.id === 'xpeng-g6-685')!
    expect(clearanceLabel(g6)).toBe('160–175 mm (sources disagree)')
    const sealion = all.find((m) => m.id === 'byd-sealion7-825')!
    expect(clearanceLabel(sealion)).toMatch(/Not verified/)
  })

  it('clearance splits into a nowrap range and a disagree flag for the card face', () => {
    const g6 = all.find((m) => m.id === 'xpeng-g6-685')!
    expect(clearanceRange(g6)).toBe('160–175 mm')
    expect(clearanceDisagrees(g6)).toBe(true)
    const sealion = all.find((m) => m.id === 'byd-sealion7-825')!
    expect(clearanceRange(sealion)).toBe('Not verified')
    expect(clearanceDisagrees(sealion)).toBe(false)
  })

  it("don't-buy verdict: no home charging → don't buy (yet)", () => {
    expect(buyVerdict('none-yet', 0, true).verdict).toBe('dont-buy-yet')
    expect(buyVerdict('public-only', 80, true).verdict).toBe('dont-buy-yet')
    expect(buyVerdict('public-only', 40, true).verdict).not.toBe('dont-buy-yet')
    expect(buyVerdict('solar-home', 0, false).verdict).toBe('caution')
    expect(buyVerdict('solar-home', 0, true).verdict).toBe('buy')
  })
})
