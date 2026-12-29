import { test, expect } from 'bun:test'

import { contributorRows, intervalSelection, muscleBars, readings } from '@/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-bars'
import { getMuscleTrends } from '@/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-trends'
import { midnight } from '@/app/progress/period/period'
import { plotWidth } from '@/app/progress/trends/trend'
import { Sides } from '@/shared/constants'

const from = new Date(2024, 2, 9)
const range = { from, until: midnight(from, 90) }
const series = getMuscleTrends(
  [
    {
      id: 'a',
      exercises: [
        { id: 'x', title: 'Lift', sets: [{ id: 'one', start: from, end: new Date(+from + 10000), weight: -10, reps: 2, side: Sides.Left }] },
      ],
    },
  ],
  { Lift: { tensionPercentage: 50, loadingDistribution: { Pecs: 100 } } },
  'Pecs',
  range,
)!

test('selection keeps clipped dates and contributors across measures', () => {
  const volume = muscleBars(series, 'volume', intervalSelection(series, 0))
  expect(volume.selected.partial).toBe(true)
  expect(volume.selected.sessions[0].id).toBe('a')
  expect(volume.bars[0].values).toEqual([-20, null])
  expect(volume.scale.max).toBe(0)
  expect(volume.y(-20)).toBeGreaterThan(volume.baseline)
  const sets = muscleBars(series, 'sets', intervalSelection(series, volume.index))
  expect(sets.selected.id).toBe(volume.selected.id)
  expect(sets.y(1)).toBeLessThan(sets.baseline)
  expect(muscleBars(series, 'tension', intervalSelection(series, 0)).selected.id).toBe(volume.selected.id)
})

test('every visible bar maps to its own interval after window shifts', () => {
  const chart = muscleBars(series, 'volume')
  expect(chart.window.size).toBe(11)
  chart.bars.forEach(({ x, bucket }) => {
    const index = chart.window.hit((x * 237) / plotWidth, 237)
    expect(series.at(index)?.id).toBe(bucket.id)
  })
  expect(chart.selected.sessions).toEqual([])
  expect(chart.scale.min).toBe(0)
  expect(chart.scale.max).toBe(0)
  expect(Number.isFinite(chart.baseline)).toBe(true)
})

test('equal side readings collapse, including missing data and measured zero', () => {
  const work = series.at(0)!.total
  expect(readings({ ...work, volume: [4240, 4240] }, 'volume')).toEqual([4240])
  expect(readings({ ...work, tension: [null, null] }, 'tension')).toEqual([null])
  expect(readings({ ...work, tension: [0, 0] }, 'tension')).toEqual([0])
  expect(readings({ ...work, volume: [0, null] }, 'volume')).toEqual([0, null])
  expect(muscleBars(series, 'volume').paired).toBe(false)
  expect(muscleBars(series, 'volume', intervalSelection(series, 0)).paired).toBe(true)
})

test('selection survives refreshed data for the same dates and resets for shifted dates', () => {
  const selection = intervalSelection(series, 0)
  const refreshed = getMuscleTrends([], {}, 'Pecs', { ...range })!
  expect(muscleBars(refreshed, 'sets', selection).selected.sessions).toEqual([])
  expect(muscleBars(refreshed, 'sets', selection).index).toBe(0)
  const shifted = getMuscleTrends([], {}, 'Pecs', { from: midnight(from, 1), until: midnight(range.until, 1) })!
  expect(muscleBars(shifted, 'sets', selection).index).toBe(shifted.length - 1)
})

test('contributors match the displayed localized date and title without filtering totals', () => {
  const session = series.at(0)!.sessions[0]
  const sessions = Array.from({ length: 11 }, (_, i) => ({ ...session, id: String(i), title: i === 10 ? 'Bench' : 'Lift', start: midnight(from, i) }))
  const date = sessions[10].start.toLocaleDateString('ru-RU')
  expect(contributorRows(sessions, 'ru-RU', 'bench ' + date).map((row) => row.session.id)).toEqual(['10'])
  expect(contributorRows(sessions, 'en-US', 'absent')).toEqual([])
  expect(contributorRows(sessions, 'en-US', '')).toHaveLength(11)
})
