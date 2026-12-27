import { expect, test } from 'bun:test'

import { getExerciseTrends } from '@/features/stats/exercise-trends'
import { Sides, TrackingModes } from '@/global/constants'
import type { ISetProps } from '@/global/types'

const session = (sets: ISetProps[], id = 'one', start = new Date(1000)) => ({
  id,
  exercises: [{ id: 'slot', title: 'Press', sets: sets.map((set, index) => (index === 0 ? { start, ...set } : set)) }],
})

test('combines exact slots and orders selected Sessions by start and ID', () => {
  const first = session([
    { id: 'a', weight: 85, reps: 4 },
    { id: 'b', weight: 75, reps: 10 },
    { id: 'planned', planned: true, weight: 100 },
  ])
  first.exercises.push(
    { id: 'second', title: 'Press', sets: [{ id: 'c', weight: 72.5, reps: 8 }] },
    { id: 'other', title: 'press', sets: [{ id: 'd', weight: 200 }] },
  )
  const points = getExerciseTrends(
    [
      session([{ id: 'active' }], 'later', new Date(2000)),
      first,
      session([{ id: 'empty', planned: true }]),
      session([{ id: 'tie' }], 'a'),
      session([{ id: 'outside' }], 'end', new Date(3000)),
    ],
    'Press',
    undefined,
    { from: new Date(1000), until: new Date(3000) },
  )
  expect(points.map((point) => point.id)).toEqual(['a', 'one', 'later'])
  const point = points[1]
  expect(point.sets.map((set) => set.id)).toEqual(['a', 'b', 'c'])
  expect(point.maxWeight[0]).toMatchObject({ value: 85, setIds: ['a'] })
  expect(point.maxVolume[0]).toMatchObject({ value: 750, setIds: ['b'] })
  expect(point.totalVolume[0]).toMatchObject({ value: 1670, partial: false, setIds: ['a', 'b', 'c'] })
  expect(points[2].totalVolume[0]).toMatchObject({ value: null, partial: false, setIds: [] })
})

test('uses completed seconds across rests only in Time mode', () => {
  const history = [
    session(
      [24, 42, 58].map((seconds, index) => ({
        id: String(index),
        start: new Date(index * 100000),
        end: new Date(index * 100000 + seconds * 1000),
        weight: 5,
        reps: 2,
      })),
    ),
  ]
  const [point] = getExerciseTrends(history, 'Press', TrackingModes.Time)
  expect(point.maxTime[0]).toMatchObject({ value: 58, setIds: ['2'] })
  expect(point.totalTime[0].value).toBe(124)
  expect(point.totalVolume[0].value).toBeNull()
  expect(point.maxWeight[0].setIds).toEqual(['0', '1', '2'])
  const [reps] = getExerciseTrends(history, 'Press')
  expect(reps.totalVolume[0].value).toBe(30)
  expect(reps.maxTime[0].value).toBeNull()
})

test('retains zero, missing inputs and side-specific ties', () => {
  const [point] = getExerciseTrends(
    [
      session([
        { id: 'both', weight: 2.25, reps: 2 },
        { id: 'left', weight: 4.5, reps: 1, side: Sides.Left },
        { id: 'right', weight: 0, reps: 3, side: Sides.Right },
        { id: 'missing', weight: 10, side: Sides.Right },
        { id: 'noLoad', weight: null, reps: 2, side: Sides.Right },
      ]),
    ],
    'Press',
  )
  expect(point.maxVolume[0].setIds).toEqual(['both', 'left'])
  expect(point.totalVolume).toEqual([
    { side: Sides.Left, value: 9, partial: false, setIds: ['both', 'left'] },
    { side: Sides.Right, value: 4.5, partial: true, setIds: ['both', 'right'] },
  ])
  expect(point.maxWeight[1].value).toBe(10)
  expect(point.sets[2].volume).toBe(0)
})

test('keeps zero seconds and skips reversed, invalid and unfinished durations', () => {
  const [point] = getExerciseTrends(
    [
      session([
        { id: 'zero', end: new Date(1000) },
        { id: 'bad', start: new Date(1), end: new Date(0) },
        { id: 'invalid', start: new Date(0), end: new Date(NaN) },
        { id: 'active', start: new Date(2) },
      ]),
    ],
    'Press',
    TrackingModes.Time,
  )
  expect(point.totalTime).toMatchObject([{ value: 0, partial: true, setIds: ['zero'] }])
})
