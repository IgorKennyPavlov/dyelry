import { duration } from '../report/metric'

export const trendDuration = (seconds: number, language: string) => {
  const milliseconds = Math.round(seconds * 1000)
  const remainder = milliseconds % 1000
  const suffix = remainder ? (remainder / 1000).toLocaleString(language, { maximumFractionDigits: 3 }).slice(1) : ''
  return duration(Math.floor(milliseconds / 1000)) + suffix
}

export const trendNumber = (value: number, language: string) => value.toLocaleString(language, { maximumSignificantDigits: 15 })

export const plotWidth = 300
export const plotStart = 10
export const plotSpan = plotWidth - 2 * plotStart

interface ITrendItem {
  id: string
}
export const selectedIndex = (points: ITrendItem[], id?: string) => {
  const index = points.findIndex((point) => point.id === id)
  return index < 0 ? points.length - 1 : index
}

export const trendWindow = (count: number, index: number, limit = 21) => {
  const size = Math.min(count, limit)
  const start = Math.max(0, Math.min(count - size, index - Math.floor(size / 2)))
  const x = (offset: number) => (size <= 1 ? 0.5 : offset / (size - 1))
  const nearest = (fraction: number) => start + Math.round(Math.max(0, Math.min(1, fraction)) * (size - 1))
  const hit = (location: number, width: number) => nearest(((location * plotWidth) / width - plotStart) / plotSpan)
  return { start, size, x, nearest, hit }
}

export const trendScale = (values: number[]) => {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const factor = Math.max(Math.abs(min), Math.abs(max)) || 1
  const y = (value: number) => (min === max ? 0.5 : (max / factor - value / factor) / (max / factor - min / factor))
  return { min, max, y }
}
