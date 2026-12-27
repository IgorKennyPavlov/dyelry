import { expect, test } from 'bun:test'

import { compare, mirroredHalf, legend, symbols } from '@/features/stats/comparison'
import { measuredValue } from '@/features/stats/metric'
import type { IMuscleSummary } from '@/features/stats/muscle-summary'
import { countDates, getPeriodRange, midnight } from '@/features/stats/period'
import { getReport } from '@/features/stats/weekly-stats'
import { TrackingModes } from '@/global/constants'

test('repeated fractional shares reach the exact endpoint', () => {
  const sets = Array.from({ length: 10 }, (_, id) => ({ id: String(id), weight: 1, reps: 1, start: new Date(0), end: new Date(1000) }))
  const report = getReport([{ id: 'session', exercises: [{ id: 'exercise', title: 'Row', sets }] }], {
    Row: { trackingMode: TrackingModes.Reps, tensionPercentage: 100, loadingDistribution: { Lats: 10 } },
  })
  const row = report.muscles.find((item) => item.muscle === 'Lats')!
  expect(compare(row, 'volume', [1, 1])).toEqual(['within', 'within'])
  expect(compare(row, 'tension', [1, 1])).toEqual(['within', 'within'])
  expect(measuredValue(59.9, 'tension', 'en', 'below')).toBe('<1:00')
})

const work: IMuscleSummary['total'] = { sets: 0, volume: [null, 0], tension: [60, 150] }
test('each side shares the inclusive range, sets have one result', () => {
  expect(compare(work, 'sets', [0, 1])).toEqual(['within'])
  expect(compare(work, 'sets', [1, 1])).toEqual(['below'])
  expect(compare(work, 'volume', [1, 2])).toEqual(['unavailable', 'below'])
  expect(compare(work, 'volume')).toEqual(['unavailable', 'untargeted'])
  expect(compare(work, 'tension', [90, 120])).toEqual(['below', 'above'])
  expect(compare(work, 'tension', [60, 150])).toEqual(['within', 'within'])
  expect(compare({ ...work, tension: [null, null] }, 'tension', [60, 150])).toEqual(['unavailable', 'unavailable'])
})
test('classifies before rounding and marks apparent endpoints', () => {
  expect(compare({ ...work, volume: [9.999, 10.001] }, 'volume', [10, 10])).toEqual(['below', 'above'])
  expect(measuredValue(9.999, 'volume', 'en', 'below')).toBe('<10')
  expect(measuredValue(60.01, 'tension', 'en', 'above')).toBe('>1:00')
})
test('anatomical left is screen right in front and screen left in back', () => {
  expect(mirroredHalf('front', 'left')).toBe(false)
  expect(mirroredHalf('back', 'left')).toBe(true)
  expect(mirroredHalf('front', 'right')).toBe(true)
  expect(mirroredHalf('back', 'right')).toBe(false)
  expect(legend.map((key) => symbols[key])).toEqual(['▼', '●', '▲', '■'])
})
test('only seven local dates qualify including shifted custom dates', () => {
  const today = new Date(2026, 2, 12)
  const qualifies = (period: Parameters<typeof getPeriodRange>[0]) => {
    const range = getPeriodRange(period, today)
    return !!range && countDates(range) === 7
  }
  expect(([7, 30, 90, 'all'] as const).map(qualifies)).toEqual([true, false, false, false])
  expect([6, 7, 8].map((days) => qualifies({ from: midnight(today, -days - 1), until: midnight(today, -1) }))).toEqual([false, true, false])
})
