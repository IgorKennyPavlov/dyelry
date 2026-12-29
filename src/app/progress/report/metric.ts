import type { TFunction } from 'i18next'

import { rank, type TSort } from './rank-results'
import type { IMuscleSummary } from '../muscles/muscle-summary'
import { classify } from '../muscles/target-comparison'

import type { TMuscle } from '@/shared/constants'
import type { TRange } from '@/store/weekly-targets'

export const metrics = ['sets', 'volume', 'tension'] as const
export type TMetric = (typeof metrics)[number]

export const duration = (seconds: number) => {
  const rounded = Math.round(seconds)
  return Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0')
}

export const targetValue = ([low, high]: TRange, metric: TMetric, locale: string, t: TFunction) => {
  const value = (low === high ? [low] : [low, high]).map((n) => n.toLocaleString(locale)).join(' - ')
  return metric === 'sets' ? value : t(metric === 'volume' ? 'units.repVolume' : 'units.seconds', { value })
}

export const measuredValue = (n: number, metric: TMetric, locale: string, t: TFunction, range?: TRange, seconds = false) => {
  const format = (value: number) => (metric === 'tension' && !seconds ? duration(value) : value.toLocaleString(locale, { maximumFractionDigits: 2 }))
  const amount = format(n)
  const label = t(metric === 'volume' ? 'units.repVolume' : seconds ? 'units.seconds' : 'progress.duration', { value: amount })
  if (range) {
    const status = classify(n, range)
    if (status === 'below' && amount === format(range[0])) return '<' + label
    if (status === 'above' && amount === format(range[1])) return '>' + label
  }
  return label
}

export const metricValue = (work: IMuscleSummary['total'], metric: TMetric, locale: string, t: TFunction, range?: TRange, seconds = false) => {
  const value = work[metric]
  if (typeof value === 'number') return value.toLocaleString(locale, { maximumFractionDigits: 1 })
  const format = (n: number | null) =>
    n === null ? t('progress.unavailable') : metric === 'tension' && !seconds ? duration(n) : n.toLocaleString(locale, { maximumFractionDigits: 2 })
  const [left, right] = value
  if (left === null && right === null) return t('progress.unavailable')
  if (left === right && left !== null) return measuredValue(left, metric, locale, t, range, seconds)
  const result = t('list.stats.sideTotals', { left: format(left), right: format(right) })
  return t(metric === 'volume' ? 'units.repVolume' : seconds ? 'units.seconds' : 'progress.duration', { value: result })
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
