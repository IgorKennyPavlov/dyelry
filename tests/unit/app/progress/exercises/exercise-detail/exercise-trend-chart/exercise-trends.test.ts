import { expect, test } from 'bun:test'

import { getExerciseTrends } from '@/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends'
import { Feels, Sides, TrackingModes } from '@/shared/constants'
import type { ISetProps } from '@/shared/types'

const key = (id: string, slot = 'slot') => JSON.stringify([slot, id])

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
  expect(point.maxWeight[0]).toMatchObject({ value: 85, setKeys: [key('a')] })
  expect(point.maxVolume[0]).toMatchObject({ value: 750, setKeys: [key('b')] })
  expect(point.totalVolume[0]).toMatchObject({ value: 1670, partial: false, setKeys: [key('a'), key('b'), key('c', 'second')] })
  expect(points[2].totalVolume[0]).toMatchObject({ value: null, partial: false, setKeys: [] })
})

test('excludes misses from Max weight and its ties while keeping completed Failed reps', () => {
  const [point] = getExerciseTrends(
    [
      session([
        { id: 'lift', weight: 90, reps: 1, feels: Feels.Failed },
        { id: 'same', weight: 90, reps: 0 },
        { id: 'heavier', weight: 100, reps: 0, feels: Feels.Failed },
      ]),
    ],
    'Press',
  )

  expect(point.maxWeight[0]).toMatchObject({ value: 90, partial: false, setKeys: [key('lift')] })
  expect(point.sets[2]).toMatchObject({ weight: 100, reps: 0, volume: 0 })
  expect(point.totalVolume[0]).toMatchObject({ value: 90, partial: false })
})

test('leaves a gap for a session with only misses and ignores rep counts in Time mode', () => {
  const history = [session([{ id: 'only', weight: 110, reps: 0, end: new Date(6000) }])]
  const [miss] = getExerciseTrends(history, 'Press')

  expect(miss.maxWeight[0]).toMatchObject({ value: null, partial: false, setKeys: [] })
  expect(miss.totalVolume[0].value).toBe(0)
  const [hold] = getExerciseTrends(history, 'Press', TrackingModes.Time)

  expect(hold.maxWeight[0]).toMatchObject({ value: 110, setKeys: [key('only')] })
  expect(hold.totalTime[0].value).toBe(5)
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
  expect(point.maxTime[0]).toMatchObject({ value: 58, setKeys: [key('2')] })
  expect(point.totalTime[0].value).toBe(124)
  expect(point.totalVolume[0].value).toBeNull()
  expect(point.maxWeight[0].setKeys).toEqual([key('0'), key('1'), key('2')])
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
  expect(point.maxVolume[0].setKeys).toEqual([key('both'), key('left')])
  expect(point.totalVolume).toEqual([
    { side: Sides.Left, value: 9, partial: false, setKeys: [key('both'), key('left')] },
    { side: Sides.Right, value: 4.5, partial: true, setKeys: [key('both'), key('right')] },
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
  expect(point.totalTime).toMatchObject([{ value: 0, partial: true, setKeys: [key('zero')] }])
})

test('identifies tied signed loads across slots with the same raw set ID', () => {
  const history = session([{ id: '1', weight: -2, reps: 6 }])
  history.exercises.push({ id: 'second', title: 'Press', sets: [{ id: '1', weight: -2, reps: 4 }] })
  const [point] = getExerciseTrends([history], 'Press')
  expect(point.sets.map((set) => [set.slotId, set.id, set.volume])).toEqual([
    ['slot', '1', -12],
    ['second', '1', -8],
  ])
  expect(point.maxWeight[0]).toMatchObject({ value: -2, setKeys: [key('1'), key('1', 'second')] })
  expect(point.maxVolume[0]).toMatchObject({ value: -8, setKeys: [key('1', 'second')] })
  expect(point.totalVolume[0]).toMatchObject({ value: -20, setKeys: point.sets.map((set) => set.key) })
})

test('leaves an overflowing total unavailable even with later finite sets', () => {
  const [point] = getExerciseTrends(
    [session([Number.MAX_VALUE, Number.MAX_VALUE, 1].map((weight, index) => ({ id: String(index), weight, reps: 1 })))],
    'Press',
  )
  expect(point.maxVolume[0].value).toBe(Number.MAX_VALUE)
  expect(point.totalVolume[0]).toMatchObject({ value: null, partial: false, setKeys: [] })
})
