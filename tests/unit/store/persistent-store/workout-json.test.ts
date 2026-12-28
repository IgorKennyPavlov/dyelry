import { expect, test } from 'bun:test'

import { decodeWorkout, encodeWorkoutCollection, reviveWorkoutCollection } from '@/store/persistent-store/workout-json'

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
  const { envelope } = read(measured)
  expect(encodeWorkoutCollection('sessions', envelope, reviveWorkoutCollection('sessions', envelope))).toEqual(envelope)
  expect(() => read({ ...measured, weight: null })).toThrow()
  expect(() => read({ ...measured, planned: true })).toThrow()
  expect(() => read(measured, 2)).toThrow()
})
test('legacy single weights stay identifiable and version 2 keeps its schema', () => {
  for (const version of [0, 1, 2]) {
    const legacy = { id: 'old', weight: -4, reps: null }
    const { envelope } = read(legacy, version)
    expect(envelope).toEqual(read(legacy).envelope)
    expect(decodeWorkout(JSON.stringify(envelope), 'sessions', 'test').migrated).toBe(false)
  }
  expect(() =>
    decodeWorkout(JSON.stringify({ version: 2, state: { exerciseData: { Dip: { loadingDistribution: {} } } } }), 'exerciseData', 'test'),
  ).toThrow()
})
