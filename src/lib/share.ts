/**
 * Share links — the planner state is encoded in URL params: nothing is
 * stored server-side, and a shared link reopens the same car, filters
 * and tab.
 */
export interface ShareState {
  tab?: string
  model?: string
  budget?: number
  km?: number
  charging?: string
  english?: string
  powertrain?: string
}

export function encodeShare(state: ShareState): string {
  const p = new URLSearchParams()
  if (state.tab) p.set('tab', state.tab)
  if (state.model) p.set('model', state.model)
  if (state.budget) p.set('budget', String(state.budget))
  if (state.km) p.set('km', String(state.km))
  if (state.charging) p.set('charging', state.charging)
  if (state.english) p.set('english', state.english)
  if (state.powertrain) p.set('powertrain', state.powertrain)
  const q = p.toString()
  return q ? `${window.location.pathname}?${q}` : window.location.pathname
}

export function decodeShare(search: string): ShareState {
  const p = new URLSearchParams(search)
  const num = (k: string): number | undefined => {
    const v = p.get(k)
    if (v === null) return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
  }
  return {
    tab: p.get('tab') ?? undefined,
    model: p.get('model') ?? undefined,
    budget: num('budget'),
    km: num('km'),
    charging: p.get('charging') ?? undefined,
    english: p.get('english') ?? undefined,
    powertrain: p.get('powertrain') ?? undefined,
  }
}
