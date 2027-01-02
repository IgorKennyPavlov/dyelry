import type { TFunction } from 'i18next'

import { rank, type TSort } from './rank-results'
import type { IMuscleSummary } from '../muscles/muscle-summary'

import type { TMuscle } from '@/shared/constants'

export const metrics = ['sets', 'volume', 'tension', 'exposure'] as const
export type TMetric = (typeof metrics)[number]

export const duration = (seconds: number) => {
  const rounded = Math.round(seconds)
  return Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0')
}

export const metricValue = (work: IMuscleSummary['total'], metric: TMetric, locale: string, t: TFunction, seconds = false) => {
  const value = work[metric]
  if (typeof value === 'number') return value.toLocaleString(locale, { maximumFractionDigits: 1 })
  const format = (n: number | null) =>
    n === null ? t('progress.unavailable') : metric === 'tension' && !seconds ? duration(n) : n.toLocaleString(locale, { maximumFractionDigits: 2 })
  const units = (value: string) =>
    t(metric === 'exposure' ? 'units.loadExposure' : metric === 'volume' ? 'units.repVolume' : seconds ? 'units.seconds' : 'progress.duration', {
      value,
    })
  const [left, right] = value
  if (left === null && right === null) return t('progress.unavailable')
  if (left === right && left !== null) return units(format(left))
  const result = t('list.stats.sideTotals', { left: format(left), right: format(right) })
  return units(result)
}

export const muscleRows = (
  summaries: Map<TMuscle, IMuscleSummary>,
  name: (id: TMuscle) => string,
  query: string,
  locale: string,
  sort: TSort = 'most',
) =>
  rank(
    Array.from(summaries, ([id, summary]) => ({ id, summary, name: name(id), sets: summary.total.sets })),
    query,
    sort,
    locale,
  )
