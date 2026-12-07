import { expect, test } from 'bun:test'

import { getWeeklyStats } from '@/features/stats/weekly-stats'
import { copyTemplateToSession } from '@/features/workouts/copy-template-to-session'
import { Sides, TrackingModes, getDefaultTensionPercentage } from '@/global/constants'
import { getSessionInterval } from '@/global/helpers'
import { exerciseDataFormSchema, timedSetFormSchema } from '@/global/schemas'
import type { IExerciseDataProps, ISessionProps } from '@/global/types'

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

test('recalculates the same sets after editing tension, muscle share, body-weight rate and tracking mode', () => {
  const hang = exerciseData.Hang
  const getForearms = (changes: Partial<IExerciseDataProps>) =>
    getWeeklyStats(sessions, { Hang: { ...hang, ...changes } }, now)?.find(({ muscle }) => muscle === 'Forearms')

  expect(getForearms({ tensionPercentage: 50 })).toMatchObject({ tension: [15, 15], exposure: [1455, 1455] })
  expect(getForearms({ tensionPercentage: 0 })).toMatchObject({ tension: [0, 0], exposure: [0, 0] })
  expect(getForearms({ loadingDistribution: { Forearms: 50 } })).toMatchObject({ tension: [15, 15], exposure: [1455, 1455] })
  expect(getForearms({ bodyWeightRate: 50 })).toMatchObject({ tension: [30, 30], exposure: [1455, 1455] })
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

test('copies planned loads with fresh IDs and reports only started sets', () => {
  const template = {
    id: 'template',
    title: 'Hang plan',
    exercises: [
      { id: 'exercise-a', title: 'Squat', sets: [{ id: 'a', reps: 8, weight: 100 }] },
      {
        id: 'exercise-b',
        title: 'Hang',
        sets: [
          { id: 'b', weight: 97, start, end: end(45), comment: 'old record' },
          { id: 'c', weight: 90 },
        ],
      },
    ],
  }
  let nextID = 0
  const session = copyTemplateToSession(template, () => String(++nextID))
  expect(session.id).toBe('1')
  expect(session.exercises?.[0].sets?.[0]).toMatchObject({ id: '3', reps: 8, weight: 100, planned: true })
  expect(session.exercises?.[1].sets?.[0]).toMatchObject({ id: '5', weight: 97, planned: true })
  const firstHold = session.exercises?.[1].sets?.[0]
  expect(firstHold?.start).toBeUndefined()
  expect(firstHold?.end).toBeUndefined()
  expect(firstHold?.comment).toBeUndefined()
  expect(getWeeklyStats([session], exerciseData, now)).toBeUndefined()

  Object.assign(firstHold!, { planned: undefined, start, end: end(30) })
  expect(getSessionInterval(session)).toEqual([start, undefined])
  expect(getWeeklyStats([session], exerciseData, now)).toEqual([
    { muscle: 'Forearms', sets: 1, volume: [null, null], tension: [30, 30], exposure: [2910, 2910] },
  ])
})

test('dates a copied Session when its second planned set is performed first', () => {
  const template = {
    id: 'template',
    exercises: [
      {
        id: 'hang',
        title: 'Hang',
        sets: [
          { id: 'first', weight: 90 },
          { id: 'second', weight: 97 },
        ],
      },
    ],
  }
  let nextID = 0
  const session = copyTemplateToSession(template, () => String(++nextID))
  const secondHold = session.exercises?.[0].sets?.[1]
  expect(secondHold).toBeDefined()
  expect(getSessionInterval(session)).toEqual([undefined, undefined])

  Object.assign(secondHold!, { planned: undefined, start })
  expect(getSessionInterval(session)).toEqual([start, undefined])

  Object.assign(secondHold!, { end: end(30) })
  expect(getSessionInterval(session)).toEqual([start, end(30)])
  expect(getWeeklyStats([session], exerciseData, now)).toEqual([
    { muscle: 'Forearms', sets: 1, volume: [null, null], tension: [30, 30], exposure: [2910, 2910] },
  ])
  expect(getWeeklyStats([session], exerciseData, end(8 * 86400))).toBeUndefined()
})

test('requires a finite tension percentage from 0 to 100 at Save', () => {
  const form = { trackingMode: TrackingModes.Reps, bodyWeightRate: '', loadingDistribution: [] }
  for (const tensionPercentage of ['', '  ', '-0.1', '100.1', 'unavailable', 'Infinity', '1e309']) {
    expect(exerciseDataFormSchema.safeParse({ ...form, tensionPercentage }).success).toBe(false)
  }
  for (const [input, expected] of [
    ['0', 0],
    ['60', 60],
    ['100', 100],
    [' 12,5 ', 12.5],
  ] as const) {
    expect(exerciseDataFormSchema.parse({ ...form, tensionPercentage: input }).tensionPercentage).toBe(expected)
  }
  expect(getDefaultTensionPercentage(TrackingModes.Reps)).toBe(75)
  expect(getDefaultTensionPercentage(TrackingModes.Time)).toBe(100)
})

test('validates a timed set with load, effort, side and comment but no reps', () => {
  const draft = { weight: '97', feels: 'Ok', side: 'Left', comment: 'Hang' } as const
  expect(timedSetFormSchema.parse(draft)).toEqual({ ...draft, weight: 97 })
  expect(timedSetFormSchema.safeParse({ ...draft, weight: '' }).success).toBe(false)
})
