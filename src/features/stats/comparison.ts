import type { TMetric } from './metric'
import type { IMuscleSummary } from './muscle-summary'

import type { TRange } from '@/store/persistent-store/weekly-targets'

export const legend = ['below', 'within', 'above', 'untargeted'] as const
export const symbols = { below: '▼', within: '●', above: '▲', untargeted: '■', unavailable: '-' }
export type TStatus = keyof typeof symbols
export type TResult = [TStatus] | [TStatus, TStatus]

export const classify = (actual: number | null, range?: TRange): TStatus => {
  if (actual === null) return 'unavailable'
  if (!range) return 'untargeted'
  // Allow a few units of floating-point error when summing fractional shares.
  const noise = Math.min(1e-9, Math.abs(actual) * Number.EPSILON * 8)
  if (range[0] - actual > noise) return 'below'
  return actual - range[1] > noise ? 'above' : 'within'
}

export const compare = (work: IMuscleSummary['total'], metric: TMetric, range?: TRange): TResult => {
  const value = work[metric]
  if (typeof value === 'number') return [classify(value, range)]
  return [classify(value[0], range), classify(value[1], range)]
}

export const mirroredHalf = (view: 'front' | 'back', side: 'left' | 'right') => (view === 'front' ? side === 'right' : side === 'left')
