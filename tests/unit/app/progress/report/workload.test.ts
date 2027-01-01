import { expect, test } from 'bun:test'

import { getWeeklyStats } from '@/app/progress/report/workload'
import { Feels, Sides, TrackingModes } from '@/shared/constants'
import type { IExerciseDataProps, ISessionProps } from '@/shared/types'

const now = new Date('2026-12-06T16:00:00Z')
const start = new Date('2026-12-06T12:00:00Z')
const end = (seconds: number) => new Date(start.valueOf() + seconds * 1000)

const exerciseData = {
  Squat: { trackingMode: TrackingModes.Reps, tensionPercentage: 60, bodyWeightRate: 100, loadingDistribution: { Quads: 85 } },
  Hang: { trackingMode: TrackingModes.Time, tensionPercentage: 100, bodyWeightRate: 100, loadingDistribution: { Forearms: 100 } },
} satisfies Record<string, IExerciseDataProps>

const sessions = [
  {
    id: 'workout',
    exercises: [
      { id: 'squat', title: 'Squat', sets: [{ id: 'squat-set', start, end: end(45), weight: 100, reps: 10 }] },
      { id: 'hang', title: 'Hang', sets: [{ id: 'hang-set', start, end: end(30), weight: 97, reps: 1 }] },
    ],
  },
] satisfies ISessionProps[]

test('calculates the logged squat and hang in a mixed week using current Exercise Data', () => {
  const stats = getWeeklyStats(sessions, exerciseData, now)
  expect(stats?.find(({ muscle }) => muscle === 'Forearms')).toEqual({
    muscle: 'Forearms',
    sets: 1,
    volume: [null, null],
    tension: [30, 30],
    exposure: [2910, 2910],
  })
  const quads = stats?.find(({ muscle }) => muscle === 'Quads')
  expect(quads).toMatchObject({ sets: 1, volume: [850, 850] })
  expect(quads?.tension[0]).toBeCloseTo(22.95)
  expect(quads?.exposure[0]).toBeCloseTo(2295)
  expect(quads?.tension[1]).toBe(quads?.tension[0])
  expect(quads?.exposure[1]).toBe(quads?.exposure[0])
  expect(getWeeklyStats(sessions, exerciseData, end(8 * 86400))).toBeUndefined()
})

test('a missed single and a completed single with poor form both earn tension but only the completed rep adds volume', () => {
  const bench = { trackingMode: TrackingModes.Reps, tensionPercentage: 75, loadingDistribution: { Pecs: 80 } }

  const attempt = (reps: number) => {
    const set = { id: 'attempt', start, end: end(5), weight: 100, reps, feels: Feels.Failed }
    const session = { id: 'workout', exercises: [{ id: 'press', title: 'Bench', sets: [set] }] }

    return getWeeklyStats([session], { Bench: bench }, now)?.[0]
  }

  expect(attempt(0)).toEqual({ muscle: 'Pecs', sets: 1, tension: [3, 3], exposure: [300, 300], volume: [0, 0] })
  expect(attempt(1)).toEqual({ muscle: 'Pecs', sets: 1, tension: [3, 3], exposure: [300, 300], volume: [80, 80] })
})

test('recalculates a recorded hold for tension, muscle share and tracking mode only', () => {
  const hang = exerciseData.Hang
  const getForearms = (changes: Partial<IExerciseDataProps>) =>
    getWeeklyStats(sessions, { Hang: { ...hang, ...changes } }, now)?.find(({ muscle }) => muscle === 'Forearms')

  expect(getForearms({ tensionPercentage: 50 })).toMatchObject({ tension: [15, 15], exposure: [1455, 1455] })
  expect(getForearms({ tensionPercentage: 0 })).toMatchObject({ tension: [0, 0], exposure: [0, 0] })
  expect(getForearms({ loadingDistribution: { Forearms: 50 } })).toMatchObject({ tension: [15, 15], exposure: [1455, 1455] })
  expect(getForearms({ bodyWeightRate: 50 })).toMatchObject({ tension: [30, 30], exposure: [2910, 2910] })
  expect(getForearms({ trackingMode: TrackingModes.Reps })).toMatchObject({
    tension: [30, 30],
    exposure: [2910, 2910],
    volume: [97, 97],
  })
})

test('keeps incomplete sets in counts and credits fractional time without weight', () => {
  const stats = getWeeklyStats(
    [
      {
        id: 'workout',
        exercises: [
          {
            id: 'squat',
            title: 'Squat',
            sets: [
              { id: 'no-end', start, weight: 100, reps: 10 },
              { id: 'no-start', end: end(10), weight: 50, reps: 15 },
              { id: 'backwards', start, end: end(-1), weight: 100, reps: 4 },
              { id: 'invalid-date', start, end: new Date(NaN), weight: 100, reps: 2 },
              { id: 'no-weight', start, end: end(0.25), side: Sides.Left },
              { id: 'null-weight', start, end: end(0.25), weight: null, side: Sides.Left },
            ],
          },
          { id: 'hang', title: 'Hang', sets: [{ id: 'not-timed', start }] },
        ],
      },
    ],
    exerciseData,
    now,
  )
  expect(stats?.find(({ muscle }) => muscle === 'Forearms')).toMatchObject({
    sets: 1,
    volume: [null, null],
    tension: [null, null],
    exposure: [null, null],
  })
  const quads = stats?.find(({ muscle }) => muscle === 'Quads')
  expect(quads).toMatchObject({ sets: 6, volume: [1997.5, 1997.5], exposure: [null, null] })
  expect(quads?.tension[0]).toBeCloseTo(0.255)
  expect(quads?.tension[1]).toBeNull()
})

test('routes unilateral work by logged side and counts a bilateral hold once', () => {
  const stats = getWeeklyStats(
    [
      {
        id: 'workout',
        exercises: [
          {
            id: 'hang',
            title: 'Hang',
            sets: [
              { id: 'left', start, end: end(2), weight: 10, side: Sides.Left },
              { id: 'right', start, end: end(4), weight: 20, side: Sides.Right },
              { id: 'both', start, end: end(8), weight: 5 },
            ],
          },
        ],
      },
    ],
    exerciseData,
    now,
  )
  expect(stats).toEqual([{ muscle: 'Forearms', sets: 3, volume: [null, null], tension: [10, 12], exposure: [60, 120] }])
})
