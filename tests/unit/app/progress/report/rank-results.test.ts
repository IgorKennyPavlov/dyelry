import { expect, test } from 'bun:test'

import { rank } from '@/app/progress/report/rank-results'
import { getReport } from '@/app/progress/report/workload'
import { Sides, TrackingModes } from '@/shared/constants'

test('counts repeated slots once per set with all configured shares and exact titles', () => {
  const title = 'Жим / %20'
  const slot = {
    id: 'first',
    title,
    sets: [
      { id: 'a', weight: 10, reps: 4, side: Sides.Left },
      { id: 'copy', planned: true },
    ],
  }
  const report = getReport(
    [
      {
        id: 'one',
        exercises: [
          slot,
          { ...slot, id: 'second', sets: [{ id: 'b', weight: 15, reps: 2, side: Sides.Right }] },
          { id: 'third', title: 'Жим /  ', sets: [{ id: 'active', start: new Date() }] },
        ],
      },
      { id: 'two', exercises: [slot] },
      { id: 'pending', exercises: [{ ...slot, sets: [{ id: 'pending', planned: true }] }] },
    ],
    { [title]: { tensionPercentage: 100, loadingDistribution: { Pecs: 50, Calves: null, Forearms: 0 } } },
  )
  expect([report.count, report.covered, report.sessions]).toEqual([4, 3, 2])
  expect(report.movements.map((m) => [m.name, m.sets])).toEqual([
    [title, 3],
    ['Жим /  ', 1],
  ])
  expect([...report.movements[0].sessions.values()].map((s) => s.sets)).toEqual([2, 1])
  expect(report.muscles.find((m) => m.muscle === 'Pecs')?.volume).toEqual([40, 15])
  expect(report.muscles.map((m) => m.sets)).toEqual([3, 3, 3])
  expect(report.movements[0].shares.get('Calves')).toBeNull()
  expect(report.movements[0].shares.get('Forearms')).toBe(0)
})
test('ranks and searches a full breakdown without changing timed totals', () => {
  const history = Array.from({ length: 12 }, (_, index) => ({
    id: String(index),
    title: 'День ' + index,
    exercises: [{ id: 'slot', title: 'Hang', sets: [{ id: 'hold', start: new Date(0), end: new Date(10000), weight: 5 }] }],
  }))
  const report = getReport(history, { Hang: { trackingMode: TrackingModes.Time, tensionPercentage: 100, loadingDistribution: { Forearms: 100 } } })
  const sessions = [...report.movements[0].sessions.values()]
  expect(rank(sessions, '11 день', 'most', 'ru').map((s) => s.id)).toEqual(['11'])
  expect(rank(sessions, 'missing', 'least', 'en')).toEqual([])
  expect(report.muscles[0]).toMatchObject({ sets: 12, tension: [120, 120], exposure: [600, 600], volume: [null, null] })
})
