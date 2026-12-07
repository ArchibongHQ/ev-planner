/**
 * Software scorecard, 0–5 (features G5, spec (c)5).
 *
 * Derived from the five software fields the data actually has — one point
 * each. The rule is stated on screen next to the score; it is a planning
 * signal, not a measurement. Sideloadable? and OTA-safe after export? have
 * no data anywhere in the build, so the UI shows them as "Not verified" —
 * never guessed.
 */
import type { EvModel } from './selection'

export interface SoftwarePoint {
  label: string
  earned: boolean
}

export interface SoftwareScore {
  score: number
  max: number
  points: SoftwarePoint[]
}

export function softwareScore(model: EvModel): SoftwareScore {
  const carplay = model.carplayAndroidAuto
  const carplayAvailable =
    !carplay.startsWith('No') && carplay !== 'Confirm on the exact car.'
  const points: SoftwarePoint[] = [
    { label: 'Native English', earned: model.englishNative === 'yes' },
    { label: 'CarPlay / Android Auto available in some form', earned: carplayAvailable },
    { label: 'No English workaround needed', earned: model.englishWorkaround.startsWith('Not needed') },
    { label: 'Phone app works without a Chinese number', earned: !model.appNeedsChineseNumber },
    { label: 'No master-account transfer required', earned: !model.appTransferRequiredInChina },
  ]
  return { score: points.filter((p) => p.earned).length, max: 5, points }
}
