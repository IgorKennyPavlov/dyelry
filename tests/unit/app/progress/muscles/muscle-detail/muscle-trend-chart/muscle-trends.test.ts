import { expect, test } from 'bun:test'

import { getMuscleTrends } from '@/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-trends'
import { midnight, selectSessions } from '@/app/progress/period/period'
import { getReport } from '@/app/progress/report/workload'
import { Sides, TrackingModes } from '@/shared/constants'
import type { TSide } from '@/shared/constants'
import type { ISessionProps } from '@/shared/types'

const from = new Date(2024, 2, 9)
const span = (days: number) => ({ from, until: midnight(from, days) })
const lift = { loadingDistribution: { Pecs: 50 }, tensionPercentage: 50, bodyWeightRate: 50 }
const data = { Lift: lift }
const session = (id: string, start: Date, side: TSide = Sides.Left) => ({
  id,
  exercises: [{ id, title: 'Lift', sets: [{ id, start, end: new Date(+start + 10000), side, weight: 10, reps: 3 }] }],
})

test('counts local dates through spring DST and preserves weekly comparisons', () => {
  const daily = getMuscleTrends([], data, 'Pecs', span(6))
  expect(daily?.unit).toBe('day')
  expect(daily?.length).toBe(6)
  expect(daily?.at(2)?.from).toEqual(new Date(2024, 2, 11))
  expect(daily?.hasHistory).toBe(false)
  expect(getMuscleTrends([], data, 'Pecs', span(7))).toBeUndefined()
  expect(getMuscleTrends([], data, 'Pecs')).toBeUndefined()
  const weeks = getMuscleTrends([], data, 'Pecs', span(8))
  expect(weeks?.length).toBe(2)
  expect(weeks?.at(0)).toMatchObject({ from, until: midnight(from, 2), partial: true })
  expect(weeks?.at(1)).toMatchObject({ from: midnight(from, 2), until: midnight(from, 8), partial: true })
  expect(getMuscleTrends([], data, 'Pecs', span(90))?.unit).toBe('week')
  expect(getMuscleTrends([], data, 'Pecs', span(91))?.unit).toBe('month')
})

test('bounds All time by recorded Sessions and indexes sparse months', () => {
  const leap = new Date(2024, 1, 29)
  const series = getMuscleTrends([session('late', new Date(2124, 3, 1)), session('early', leap)], data, 'Pecs')
  expect(series?.length).toBe(1203)
  expect(series?.at(0)).toMatchObject({ from: leap, until: new Date(2024, 2, 1), partial: true })
  expect(series?.at(1)).toMatchObject({ partial: false, sessions: [], total: { sets: 0, volume: [0, 0], tension: [0, 0] } })
  expect(series?.at(1202)?.until).toEqual(new Date(2124, 3, 2))
  expect(series?.at(1203)).toBeUndefined()
})

test('reconciles selected Sessions with the report and keeps chronological contributors', () => {
  const range = span(30)
  const sessions = [
    session('outside', range.until),
    session('later', midnight(from, 12)),
    session('b', midnight(from, 1), Sides.Right),
    session('a', from),
  ]
  const series = getMuscleTrends(sessions, data, 'Pecs', range)!
  expect(series.unit).toBe('week')
  expect(series.at(0)?.sessions.map((s) => s.id)).toEqual(['a', 'b'])
  expect(series.at(0)?.total).toEqual({ sets: 2, volume: [15, 15], exposure: [25, 25], tension: [2.5, 2.5] })
  const buckets = Array.from({ length: series.length }, (_, i) => series.at(i)!)
  const [report] = getReport(selectSessions(sessions, range), data).muscles
  expect(buckets.reduce((sum, b) => sum + b.total.sets, 0)).toBe(report.sets)
  for (const metric of ['volume', 'tension'] as const) {
    report[metric].forEach((value, i) => expect(buckets.reduce((sum, b) => sum + (b.total[metric][i] ?? 0), 0)).toBeCloseTo(value!, 10))
  }
})

test('recomputes timed work and measured zeros from current definitions', () => {
  const work: ISessionProps = session('one', from)
  work.exercises?.[0].sets?.push({ id: 'planned', planned: true, start: from })
  const trend = (trackingMode?: typeof TrackingModes.Time) =>
    getMuscleTrends([work], { Lift: { ...lift, trackingMode, loadingDistribution: { Pecs: 0 } } }, 'Pecs', span(6))?.at(0)
  expect(trend()?.total.volume).toEqual([0, null])
  expect(trend(TrackingModes.Time)?.sessions[0]).toMatchObject({ sets: 1, volume: [null, null], tension: [0, null] })
  expect(getMuscleTrends([work], {}, 'Pecs', span(6))?.hasHistory).toBe(false)
})
