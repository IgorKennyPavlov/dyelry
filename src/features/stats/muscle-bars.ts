import type { TMetric } from './metric'
import type { getMuscleTrends, IMuscleBucket } from './muscle-trends'
import { plotSpan, plotStart, trendScale, trendWindow } from './trend'

export const readings = (work: IMuscleBucket['total'], metric: TMetric): (number | null)[] => {
  const value = work[metric]
  return typeof value === 'number' ? [value] : value
}

export const muscleBars = (series: NonNullable<ReturnType<typeof getMuscleTrends>>, metric: TMetric, position?: number) => {
  const index = position !== undefined && position >= 0 && position < series.length ? position : series.length - 1
  const window = trendWindow(series.length, index, 11)
  const bars = Array.from({ length: window.size }, (_, offset) => {
    const bucket = series.at(window.start + offset)!
    return { bucket, values: readings(bucket.total, metric), x: plotStart + plotSpan * window.x(offset) }
  })
  const scale = trendScale([0, ...bars.flatMap((bar) => bar.values.filter((value) => value !== null))])
  const y = (value: number) => 10 + 96 * scale.y(value)
  return { index, window, bars, scale, y, baseline: y(0), selected: bars[index - window.start].bucket }
}
