import type { TFunction } from 'i18next'

import type { TStatus } from './comparison'
import type { IMuscleSummary } from './muscle-summary'
import { matches } from './report'

import type { TMuscle } from '@/global/constants'

export const metrics = ['sets', 'volume', 'tension'] as const
export type TMetric = (typeof metrics)[number]

export const duration = (seconds: number) => {
  const rounded = Math.round(seconds)
  return Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0')
}

export const measuredValue = (n: number, metric: TMetric, locale: string, status?: TStatus) => {
  const rounded = metric === 'tension' ? Math.round(n) : Number(n.toFixed(2))
  const marker =
    Number.isInteger(rounded) && status === 'below' && n < rounded ? '<' : Number.isInteger(rounded) && status === 'above' && n > rounded ? '>' : ''
  return marker + (metric === 'tension' ? duration(n) : n.toLocaleString(locale, { maximumFractionDigits: 2 }))
}

export const metricValue = (work: IMuscleSummary['total'], metric: TMetric, locale: string, t: TFunction, status?: TStatus) => {
  const value = work[metric]
  if (typeof value === 'number') return value.toLocaleString(locale, { maximumFractionDigits: 1 })
  const format = (n: number | null) => (n === null ? t('progress.unavailable') : measuredValue(n, metric, locale, status))
  const [left, right] = value
  if (left === null && right === null) return t('progress.unavailable')
  const result = left === right ? format(left) : t('list.stats.sideTotals', { left: format(left), right: format(right) })
  return t(metric === 'volume' ? 'units.repVolume' : 'progress.duration', { value: result })
}

export const muscleRows = (summaries: Map<TMuscle, IMuscleSummary>, name: (id: TMuscle) => string, query: string, locale: string) =>
  Array.from(summaries, ([id, summary]) => ({ id, summary, name: name(id) }))
    .filter((row) => matches(row.name, query))
    .sort((a, b) => b.summary.total.sets - a.summary.total.sets || a.name.localeCompare(b.name, locale))
