import { expect, test } from 'bun:test'

import { achievedRate } from '../../../../../src/features/workouts/exercises/achieved-rate'
import { nextSet, setHistory } from '../../../../../src/features/workouts/exercises/set-history'

const sets = Array.from({ length: 12 }, (_, index) => ({ id: String(index), planned: true, weight: 0, reps: 10 }))
const workout = {
  id: 'session',
  exercises: [
    {
      id: 'a',
      title: 'Press',
      sets: [
        { ...sets[0], start: new Date(30000), end: new Date(35000) },
        ...sets.slice(1, 11),
        { ...sets[11], start: new Date(1000), end: new Date(2200) },
      ],
    },
    { id: 'b', title: 'Press', sets: [{ id: 'other', start: new Date(5300), end: new Date(9000) }] },
  ],
}

test('rest follows chronological neighbors across slots before filtering', () => {
  const rows = setHistory(workout, 'a', false, false, [workout])
  expect(rows.filter((row) => row.number === 12)[0]).toMatchObject({ number: 12, restSeconds: 3, status: 'completed' })
  expect(rows[0].liveSince).toEqual(new Date(35000))
  expect(nextSet(rows)?.number).toBe(2)
  expect(setHistory(workout, 'b', false, false, [workout])[0].restSeconds).toBe(21)
  expect(workout.exercises[0].sets[0].id).toBe('0')
})

test('running takes priority over details and plans, templates stay planned', () => {
  const session = {
    id: 's',
    exercises: [
      {
        id: 'a',
        title: 'Press',
        sets: [...sets, { id: 'done', start: new Date(0), end: new Date(500), weight: 0 }, { id: 'live', start: new Date(900) }],
      },
    ],
  }
  const rows = setHistory(session, 'a', false, false, [session])
  expect(nextSet(rows)?.set.id).toBe('live')
  expect(nextSet(rows.slice(0, -1))?.status).toBe('details')
  expect(setHistory(session, 'a', false, true, [session])[12].status).toBe('completed')
  expect(setHistory(session, 'a', true, false, []).every((row) => row.status === 'planned' && !row.liveSince)).toBe(true)
})

test('a later start ends live rest without creating cross-session intervals', () => {
  const copy = { id: 'copy', exercises: [{ id: 'c', title: 'Press', sets }] }
  const later = { id: 'later', exercises: [{ id: 'd', title: 'Press', sets: [{ id: 'new', start: new Date(50000) }] }] }
  expect(setHistory(workout, 'a', false, false, [copy, workout])[0].liveSince).toEqual(new Date(35000))
  const rows = setHistory(workout, 'a', false, false, [later, workout, copy])
  expect(rows[0].liveSince).toBeUndefined()
  expect(rows[0].restSeconds).toBeUndefined()
  expect(rows[11].restSeconds).toBe(3)
})

test('only completed work contributes to kg/min', () => {
  const plan = { id: 'plan', planned: true, weight: 50, reps: 10 }
  const running = { id: 'run', start: new Date(0), weight: 50, reps: 10 }
  expect(achievedRate([plan, running], 2)).toBeUndefined()
  expect(achievedRate([plan, running, { ...running, id: 'done', end: new Date(5000) }], 2)).toBe(250)
})

test('pending details use fixed rest until the next start and live rest only for the latest activity', () => {
  const pending = { id: 'pending', start: new Date(1000), end: new Date(2000) }
  const session = { id: 'old', exercises: [{ id: 'a', title: 'Press', sets: [pending] }] }
  const later = { id: 'new', exercises: [{ id: 'b', title: 'Row', sets: [{ id: 'next', start: new Date(101000) }] }] }
  const combined = { ...session, exercises: [...session.exercises, ...later.exercises] }
  const [latest] = setHistory(session, 'a', false, false, [session])
  expect(latest).toMatchObject({ status: 'details', liveSince: pending.end })
  const [past] = setHistory(combined, 'a', false, false, [combined])
  expect(past).toMatchObject({ status: 'details', restSeconds: 99 })
  expect(past.liveSince).toBeUndefined()
  const [olderSession] = setHistory(session, 'a', false, false, [session, later])
  expect(olderSession.liveSince).toBeUndefined()
  expect(olderSession.restSeconds).toBeUndefined()
})
