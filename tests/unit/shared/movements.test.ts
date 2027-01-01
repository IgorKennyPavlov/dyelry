import { expect, test } from 'bun:test'

import { findExercises } from '@/app/library/catalog'
import { getReport } from '@/app/progress/report/workload'
import { renameResult, compareSettings } from '@/shared/movements'
import { configuration, movementNameSchema, movementNames, type TMovements } from '@/shared/movements'
import { EXERCISE_DATA } from '@/store/keys'
import { decodeWorkout } from '@/store/workout-json'

test('autocomplete and Library include distinct exact references and retained names', () => {
  expect(movementNameSchema.parse('  Жим  DB  ')).toBe('Жим  DB')
  expect(movementNameSchema.safeParse('  ').success).toBe(false)
  const names = ['Жим  DB', 'жим DB', 'Жим DB', 'Жим DB', 'constructor']
  const sessions = [{ id: 'S', exercises: names.map((title, i) => ({ id: String(i), title })) }]
  const templates = [{ id: 'T', exercises: [{ id: 'a', title: 'Squat' }] }]
  const saved: TMovements = { Fly: { nameOnly: true }, 'Жим DB': { nameOnly: true }, ['__proto__']: { nameOnly: true } }
  const all = movementNames([...sessions, ...templates], saved)

  expect(all).toEqual(['Жим  DB', 'жим DB', 'Жим DB', 'constructor', 'Squat', 'Fly', '__proto__'])

  expect(
    findExercises(sessions, templates, saved, (k) => k, { query: '' })
      .map((m) => m.title)
      .sort(),
  ).toEqual([...all].sort())

  expect(movementNames([], saved)).toEqual(Object.keys(saved))
  expect(configuration(saved, 'constructor')).toBeUndefined()
})

test('a name alone never changes muscle coverage or exercise results', () => {
  const sessions = [
    { id: 's', exercises: [{ id: 'e', title: 'Dip', sets: [{ id: 'a', start: new Date(0), end: new Date(10000), reps: 6, weight: 55 }] }] },
  ]

  const defaults = { tensionPercentage: 75, loadingDistribution: {} }
  const saved: TMovements = { Dip: { nameOnly: true }, Press: defaults }

  expect(configuration(saved, 'Press')).toBe(defaults)
  expect(configuration(saved, 'Dip')).toBeUndefined()
  expect(getReport(sessions, saved)).toEqual(getReport(sessions, {}))
  expect(getReport(sessions, saved).count).toBe(1)
  expect(getReport(sessions, { Dip: { ...defaults, loadingDistribution: { Pecs: 40 } } }).covered).toBe(1)
})

test('invalid markers cannot hide configurations', () => {
  for (const value of [{ nameOnly: false }, { nameOnly: true, loadingDistribution: {} }, {}]) {
    expect(() => decodeWorkout(JSON.stringify({ version: 3, state: { exerciseData: { Dip: value } } }), EXERCISE_DATA, 'test')).toThrow()
  }
})

test('retention and settings follow either input title through a rename or merge', () => {
  const defaults = { tensionPercentage: 75, loadingDistribution: {} }
  const saved: TMovements = { Name: { nameOnly: true }, Default: defaults }

  expect(renameResult(saved, 'Name', 'New')).toEqual({ nameOnly: true })
  expect(renameResult(saved, 'Fresh', 'Name')).toEqual({ nameOnly: true })
  expect(renameResult(saved, 'Fresh', 'Unsaved')).toBeUndefined()
  expect(renameResult(saved, 'Name', 'Default')).toBe(defaults)
  expect(renameResult(saved, 'Default', 'Name')).toBe(defaults)
  expect(compareSettings(defaults, { ...defaults, unilateral: false, trackingMode: 'Reps' })).toBe(true)
  expect(compareSettings(defaults, { ...defaults, loadingDistribution: { Pecs: null } })).toBe(false)
  expect(compareSettings(defaults, undefined)).toBe(false)
})
