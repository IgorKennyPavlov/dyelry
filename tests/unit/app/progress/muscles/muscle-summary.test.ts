import { expect, test } from 'bun:test'

import type { IMuscleSummary } from '@/app/progress/muscles/muscle-summary'
import { summarizeMuscles } from '@/app/progress/muscles/muscle-summary'
import { midnight, shiftRange } from '@/app/progress/period/period'
import { getReport } from '@/app/progress/report/workload'
import { Sides, TrackingModes } from '@/shared/constants'

const from = new Date(2026, 3, 1)
const span = (days: number) => ({ from, until: midnight(from, days) })
const hold = { start: new Date(0), end: new Date(45000) }
const hang = { trackingMode: TrackingModes.Time, tensionPercentage: 100, loadingDistribution: { Forearms: 100 } }

test('fills all muscles without expanding the sparse report', () => {
  const report = getReport([], {})
  const summaries = summarizeMuscles(report, span(30))
  expect(summaries.size).toBe(19)
  const zero: IMuscleSummary['total'] = { sets: 0, exposure: [0, 0], volume: [0, 0], tension: [0, 0] }
  summaries.forEach((summary) => expect(summary).toEqual({ total: zero, weekly: zero }))
  expect(report.muscles).toEqual([])
})

test('averages across rest days and shifted local dates including US spring DST', () => {
  const sets = Array.from({ length: 39 }, (_, id) => ({ id: String(id), ...hold, side: Sides.Right }))
  const report = getReport([{ id: 'one', exercises: [{ id: 'a', title: 'Hang', sets }] }], { Hang: hang })
  const before = structuredClone(report)
  for (const range of [undefined, span(1), span(7)]) {
    expect(summarizeMuscles(report, range).get('Forearms')).toEqual({
      total: { sets: 39, volume: [null, null], exposure: [null, null], tension: [null, 1755] },
    })
  }
  for (const days of [8, 30, 90]) {
    const range = shiftRange(span(days), -1)
    const summary = summarizeMuscles(report, range).get('Forearms')
    expect(summary?.weekly).toEqual({
      sets: days === 30 ? 9.1 : (39 * 7) / days,
      volume: [null, null],
      exposure: [null, null],
      tension: [null, (1755 * 7) / days],
    })
  }
  expect(report).toEqual(before)
})

test('credits bilateral holds once and leaves timed volume unavailable', () => {
  const sets = [
    { id: 'a', ...hold },
    { id: 'b', ...hold },
  ]
  const report = getReport([{ id: 'one', exercises: [{ id: 'a', title: 'Hang', sets }] }], { Hang: hang })
  expect(summarizeMuscles(report, span(7)).get('Forearms')?.total).toEqual({
    sets: 2,
    volume: [null, null],
    exposure: [null, null],
    tension: [90, 90],
  })
})

test('keeps measured zeros, incomplete timers and mixed tracking distinct', () => {
  const sets = [
    { id: 'a', ...hold, weight: 10, reps: 3, side: Sides.Left },
    { id: 'b', weight: 10, side: Sides.Right },
    { id: 'c', reps: 3, side: Sides.Right },
    { id: 'd', planned: true, ...hold },
  ]
  const report = getReport(
    [
      {
        id: 'one',
        exercises: [
          { id: 'a', title: 'Lift', sets },
          { id: 'b', title: 'Hang', sets: [{ id: 'active', start: new Date() }] },
          { id: 'c', title: 'Hold', sets: [{ id: 'done', ...hold }] },
        ],
      },
    ],
    {
      Lift: { tensionPercentage: 50, loadingDistribution: { Pecs: 50, Calves: null, Forearms: 0 } },
      Hang: { ...hang, loadingDistribution: { Tris: 100 } },
      Hold: { ...hang, loadingDistribution: { Pecs: 100 } },
    },
  )
  const summaries = summarizeMuscles(report, span(8))
  expect(summaries.get('Pecs')).toEqual({
    total: { sets: 4, exposure: [112.5, null], volume: [15, 0], tension: [56.25, 45] },
    weekly: { sets: 3.5, exposure: [98.4375, null], volume: [13.125, 0], tension: [49.21875, 39.375] },
  })
  for (const muscle of ['Calves', 'Forearms'] as const) {
    expect(summaries.get(muscle)?.total).toEqual({ sets: 3, exposure: [0, null], volume: [0, 0], tension: [0, null] })
  }
  expect(summaries.get('Tris')?.total).toEqual({ sets: 1, volume: [null, null], exposure: [null, null], tension: [null, null] })
})
