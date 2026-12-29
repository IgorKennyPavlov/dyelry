import type { getMuscleTrends, IMuscleBucket } from './muscle-trends'

import type { TMetric } from '@/app/progress/report/metric'
import { matches } from '@/app/progress/report/rank-results'
import { plotSpan, plotStart, trendScale, trendWindow } from '@/app/progress/trends/trend'

export const readings = (work: IMuscleBucket['total'], metric: TMetric): (number | null)[] => {
  const value = work[metric]
  if (typeof value === 'number') return [value]
  return value[0] === value[1] ? [value[0]] : value
}

type TSeries = NonNullable<ReturnType<typeof getMuscleTrends>>

export interface ISelection {
  index: number
  from: number
  until: number
}

export const intervalSelection = (series: TSeries, index: number): ISelection => ({
  index,
  from: +series.at(0)!.from,
  until: +series.at(series.length - 1)!.until,
})

export const muscleBars = (series: TSeries, metric: TMetric, selection?: ISelection) => {
  const bounds = intervalSelection(series, 0)
  const position = selection && selection.from === bounds.from && selection.until === bounds.until ? selection.index : undefined
  const index = position !== undefined && position >= 0 && position < series.length ? position : series.length - 1
  const window = trendWindow(series.length, index, 11)
  const visible = Array.from({ length: window.size }, (_, offset) => {
    const bucket = series.at(window.start + offset)!
    return { bucket, values: readings(bucket.total, metric), x: plotStart + plotSpan * window.x(offset) }
  })
  const paired = visible.some(({ values }) => values.length === 2)
  const bars = visible.map((bar) => (paired && bar.values.length === 1 ? { ...bar, values: [bar.values[0], bar.values[0]] } : bar))
  const scale = trendScale([0, ...bars.flatMap((bar) => bar.values.filter((value) => value !== null))])
  const y = (value: number) => 10 + 96 * scale.y(value)
  return { paired, index, window, bars, scale, y, baseline: y(0), selected: bars[index - window.start].bucket }
}

export const contributorRows = (sessions: IMuscleBucket['sessions'], language: string, query: string) => {
  const rows = sessions.map((session) => ({ session, label: [session.title, session.start.toLocaleString(language)].filter(Boolean).join(' · ') }))
  return rows.filter(({ label }) => matches(label, query))
}
