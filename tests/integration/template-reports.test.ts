import { expect, test } from 'bun:test'

import { getWeeklyStats } from '@/features/stats/weekly-stats'
import { copyTemplateToSession } from '@/features/workouts/copy-template-to-session'
import { TrackingModes } from '@/global/constants'
import { getSessionInterval } from '@/global/helpers'
import type { IExerciseDataProps } from '@/global/types'

const now = new Date('2026-12-06T16:00:00Z')
const start = new Date('2026-12-06T12:00:00Z')
const end = (seconds: number) => new Date(start.valueOf() + seconds * 1000)

const exerciseData = {
  Squat: { trackingMode: TrackingModes.Reps, tensionPercentage: 60, bodyWeightRate: 100, loadingDistribution: { Quads: 85 } },
  Hang: { trackingMode: TrackingModes.Time, tensionPercentage: 100, bodyWeightRate: 100, loadingDistribution: { Forearms: 100 } },
} satisfies Record<string, IExerciseDataProps>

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
