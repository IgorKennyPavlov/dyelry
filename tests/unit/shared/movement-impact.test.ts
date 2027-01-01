import { test, expect } from 'bun:test'

import { movementImpact, type IMovementRecords } from '@/shared/movement-impact'
import type { IExerciseDataProps } from '@/shared/types'

const defaults: IExerciseDataProps = { trackingMode: 'Reps', tensionPercentage: 75, loadingDistribution: {} }
const set = { id: 'r', start: new Date(1), end: new Date(10), comment: 'hold', reps: 0, side: 'Left', bodyLoad: { body: 80, kind: 'only' } } as const

const records = (rate: number): IMovementRecords => ({
  sessions: Array.from({ length: 150 }, (_, i) => ({ id: String(i), exercises: [{ id: 'press', title: 'Press', sets: [set] }] })),
  templates: [{ id: 'template', exercises: [{ id: 'x', title: 'Press', sets: [{ id: 'pos', side: 'Right' }] }] }],
  exerciseData: { Press: { ...defaults, unilateral: true, bodyWeightRate: rate, loadingDistribution: { Pecs: 80 } } },
})

test('preview matches all converted fields, sides and zero reps without touching the original', () => {
  for (const rate of [50, 100]) {
    const original = records(rate)
    const preview = movementImpact(original, { source: 'Press', result: { ...defaults, trackingMode: 'Time' } })

    expect(preview.counts).toEqual({ sessions: 150, templates: 1 })
    expect(preview.affected).toHaveLength(151)
    expect(preview.affected[0].effects).toEqual(['removeReps', 'removeSide', 'convert'])
    expect(preview.affected.at(-1)?.effects).toEqual(['removeSide'])
    expect(preview.templates[0].exercises?.[0].sets).toEqual([{ id: 'pos' }])
    expect(preview.sessions[149].exercises?.[0].sets).toEqual([{ id: 'r', start: set.start, end: set.end, comment: 'hold', weight: rate * 0.8 }])
    expect(original.sessions[149].exercises?.[0].sets?.[0].reps).toBe(0)
    expect(movementImpact(original, { source: 'Press', result: original.exerciseData.Press }).affected).toHaveLength(0)
    expect(movementImpact(original, { source: 'Press' }).removedMuscles).toBe(true)
  }
})

test('missing values stay unknown, ordinary weights survive, and timers block only matching edits', () => {
  const original: IMovementRecords = {
    sessions: [{ id: 's', exercises: [{ id: 'x', title: 'Hold', sets: [{ id: 'a', weight: 0, start: new Date(100) }] }] }],
    templates: [],
    exerciseData: { Hold: { ...defaults, trackingMode: 'Time' } },
  }

  const preview = movementImpact(original, { source: 'Hold', result: { ...defaults, unilateral: true, bodyWeightRate: 100 } })

  expect(preview.affected[0].effects).toEqual(['missingReps', 'missingSide'])
  expect(preview.destructive).toBe(false)
  expect(preview.sessions).toBe(original.sessions)
  expect(preview.running?.setID).toBe('a')
  expect(movementImpact(original, { source: 'Other' }).running).toBeUndefined()
})

test('a rate or tension correction never alters the measured load', () => {
  const original = records(50)
  const preview = movementImpact(original, { source: 'Press', result: { ...defaults, unilateral: true, tensionPercentage: 80, bodyWeightRate: 95 } })

  expect(preview.affected).toHaveLength(0)
  expect(preview.sessions).toBe(original.sessions)
})

test('a merge converts both original rates and preserves IDs, order, notes and independent sets', () => {
  const inputs = records(50)
  inputs.sessions = inputs.sessions.slice(0, 1)
  const exercises = inputs.sessions[0].exercises!
  exercises.push({ id: 'second', title: 'Жим', sets: [{ ...set, comment: 'Press', id: set.id }] }, { id: 'other', title: 'press', sets: [set] })
  inputs.exerciseData['Жим'] = { ...defaults, bodyWeightRate: 100, unilateral: true }
  const result = movementImpact(inputs, { source: 'Press', destination: 'Жим', merge: true, result: { ...defaults, trackingMode: 'Time' } })

  expect(result.sessions[0].exercises?.map((e) => [e.id, e.title, e.sets?.[0].weight])).toEqual([
    ['press', 'Жим', 40],
    ['second', 'Жим', 80],
    ['other', 'press', undefined],
  ])

  expect(result.sessions[0].exercises?.[1].sets?.[0]).toEqual({ id: set.id, weight: 80, start: set.start, end: set.end, comment: 'Press' })
  expect(result.templates[0].exercises?.[0].title).toBe('Жим')
  expect(Object.keys(result.exerciseData)).toEqual(['Жим'])
  expect(inputs.sessions[0].exercises?.[0].title).toBe('Press')
  expect(result.affected.map((a) => a.exerciseID)).toEqual(['press', 'second', 'x'])
  expect(result.counts).toEqual({ sessions: 1, templates: 1 })
})

test('a merge counts source occurrences once per workout but checks timers and history on both names', () => {
  const started = new Date(10)
  const original: IMovementRecords = {
    sessions: [
      {
        id: 'source',
        exercises: [
          { id: 'a', title: 'Press', sets: [{ id: 'planned', planned: true, start: started }] },
          { id: 'b', title: 'Press' },
        ],
      },
      {
        id: 'destination',
        exercises: [
          {
            id: 'c',
            title: 'Bench',
            sets: [
              { id: 'first', start: started },
              { id: 'second', start: started },
            ],
          },
        ],
      },
    ],
    templates: [{ id: 't', exercises: [{ id: 'd', title: 'Bench', sets: [{ id: 'template' }] }] }],
    exerciseData: { Press: defaults, Bench: defaults },
  }

  const preview = movementImpact(original, { source: 'Press', destination: 'Bench', merge: true, result: defaults })

  expect(preview.occurrences).toBe(2)
  expect(preview.counts).toEqual({ sessions: 1, templates: 0 })
  expect(preview.recorded).toBe(2)
  expect(preview.running).toMatchObject({ sessionID: 'destination', setID: 'first', effects: [] })
  expect(preview.affected).toEqual([])
  expect(preview.sessions[0].exercises?.[1]).toEqual({ id: 'b', title: 'Bench' })
  expect(preview.sessions[1]).toBe(original.sessions[1])
  expect(preview.templates).toBe(original.templates)
})

test('an unrepresentable conversion blocks confirmation without dropping the original measurement', () => {
  const original = records(100)
  const oversized = { ...set, bodyLoad: { kind: 'only', body: Number.MAX_VALUE } } as const
  original.sessions = [{ id: 's', exercises: [{ id: 'x', title: 'Press', sets: [oversized] }] }]

  const preview = movementImpact(original, { source: 'Press', result: { ...defaults, unilateral: true } })

  expect(preview.unavailable).toBe(true)
  expect(preview.destructive).toBe(true)
  expect(preview.affected[0].effects).toEqual(['convert'])
  expect(preview.affected[0].weight).toBeUndefined()
  expect(preview.sessions[0].exercises?.[0].sets?.[0].bodyLoad).toEqual(oversized.bodyLoad)
})

test('a preview keeps original sets for review and shares untouched sets and exercises', () => {
  const weight = { id: 'weight', weight: 50 }
  const other = { id: 'other', title: 'Row' }
  const exercises = [{ id: 'press', title: 'Press', sets: [set, weight] }, other]
  const records = { sessions: [{ id: 'session', exercises }], templates: [], exerciseData: { Press: defaults } }

  const preview = movementImpact(records, { source: 'Press', destination: '__proto__', result: { ...defaults, trackingMode: 'Time' } })
  const edited = preview.sessions[0].exercises!

  expect(preview.affected[0].original).toBe(set)
  expect(set.reps).toBe(0)
  expect(edited[0].sets![0].reps).toBeUndefined()
  expect(edited[0].sets![1]).toBe(weight)
  expect(edited[1]).toBe(other)
  expect(Object.hasOwn(preview.exerciseData, '__proto__')).toBe(true)
})
