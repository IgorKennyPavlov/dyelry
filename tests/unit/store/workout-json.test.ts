import { expect, test } from 'bun:test'

import { decodeWorkout, encodeWorkoutCollection, reviveWorkoutCollection } from '@/store/workout-json'

const read = (set: unknown, version = 3) =>
  decodeWorkout(
    JSON.stringify({ version, state: { sessions: [{ id: 's', exercises: [{ id: 'e', title: 'Dip', sets: [set] }] }] } }),
    'sessions',
    'test',
  )
const measured = {
  id: 'a',
  bodyLoad: { kind: 'weighted', body: 80, amount: 10 },
  reps: 8,
  start: { revivingType: 'data', value: '2026-01-03T00:10:00.000Z' },
}
test('structured inputs round trip with no Exercise Data', () => {
  const envelope = read(measured)
  expect(encodeWorkoutCollection('sessions', envelope, reviveWorkoutCollection('sessions', envelope))).toEqual(envelope)
  expect(() => read({ ...measured, weight: null })).toThrow()
  expect(() => read({ ...measured, planned: true })).toThrow()
})

test('rejects older and future workout versions even with valid measurements', () => {
  const set = { id: 'a', weight: -4, reps: null }
  expect(read(set).version).toBe(3)
  for (const version of [0, 1, 2, 4]) expect(() => read(set, version)).toThrow(/version/)
})
