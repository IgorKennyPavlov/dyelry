import { test, expect } from 'bun:test'

import { muscleBars } from '@/features/stats/muscle-bars'
import { getMuscleTrends } from '@/features/stats/muscle-trends'
import { midnight } from '@/features/stats/period'
import { plotWidth } from '@/features/stats/trend'
import { Sides } from '@/global/constants'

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
  const volume = muscleBars(series, 'volume', 0)
  expect(volume.selected.partial).toBe(true)
  expect(volume.selected.sessions[0].id).toBe('a')
  expect(volume.bars[0].values).toEqual([-20, null])
  expect(volume.scale.max).toBe(0)
  expect(volume.y(-20)).toBeGreaterThan(volume.baseline)
  const sets = muscleBars(series, 'sets', volume.index)
  expect(sets.selected.id).toBe(volume.selected.id)
  expect(sets.y(1)).toBeLessThan(sets.baseline)
  expect(muscleBars(series, 'tension', 0).selected.id).toBe(volume.selected.id)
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
