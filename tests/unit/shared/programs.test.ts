import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'

import { compareImport, resolveImport } from '@/shared/programs/conflicts'
import { programFileSchema, readProgram, estimateDays } from '@/shared/programs/format'
import { localProgram, publicProgram, programsSchema } from '@/shared/programs/program'
import { incompatibleTitles, renamePrograms } from '@/shared/programs/requirements'

const example = (name: string) => readProgram(JSON.parse(readFileSync('docs/programs/v1/' + name + '.dyelry.json', 'utf8')))

let count = 0

const id = () => String(++count)

test('plain and guided public v1 programs preserve prescriptions and groups without private state', () => {
  for (const name of ['strength-foundation', 'upper-lower']) {
    const file = example(name)
    const stored = localProgram(file, id)
    stored.steps[0].taken = true
    stored.next = null

    expect(programsSchema.parse([stored])).toHaveLength(1)
    const shared = JSON.parse(JSON.stringify(publicProgram(stored)))

    expect(shared).toEqual(file)
    expect(estimateDays(stored.steps)).toBe(3)
    expect(localProgram(readProgram(shared), id).steps[0].taken).toBe(false)
  }

  expect(estimateDays([{}, {}])).toBeUndefined()
  expect(estimateDays([{ restDaysAfter: 3 }])).toBe(1)
  expect(estimateDays([1, 0, 2, 4].map((restDaysAfter) => ({ restDaysAfter })))).toBe(7)
})

test('checks standalone definitions, references, future versions and target paths', () => {
  for (const name of ['Dumbbell row', 'Pull-up', 'Dead hang']) {
    const file = example('strength-foundation')
    delete file.exerciseData![name]

    expect(programFileSchema.safeParse(file).success).toBe(false)
  }

  const file = example('upper-lower')

  expect(() => readProgram({ ...file, version: 2, newField: true })).toThrow(RangeError)
  const order = file.steps[0].sequences![0].order
  order[1].set = 9

  expect(() => readProgram(file)).toThrow(/sequences/)
  order[1].set = 1
  file.steps[1].exercises[0].sets[0] = { weight: 'max' }

  expect(() => readProgram(file)).toThrow(/sets/)
  file.steps[1].exercises[0].sets[0] = { weight: 'max', reps: 1 }

  expect(() => readProgram(file)).not.toThrow()
  expect(() => readProgram({ ...file, steps: [{ ...file.steps[1], repeat: 2 }] })).toThrow(/repeat/)
})

test('conflicts distinguish reporting, recording, exact names, and collisions across the whole Library', () => {
  const item = localProgram(example('strength-foundation'), id)
  const records = {
    sessions: [{ id: 'h', exercises: [{ id: 'e', title: 'Dead hang (2)' }] }],
    templates: [],
    exerciseData: {
      'Bench press': { tensionPercentage: 40, loadingDistribution: {} },
      'Dumbbell row': { nameOnly: true as const },
      'Dead hang': { tensionPercentage: 75, loadingDistribution: {} },
    },
  }

  const review = compareImport(item, records, [item])

  expect(review.title).toBe('Strength Foundation (2)')
  const initial = review.rows.map((r) => r.initial)
  const hang = review.rows.findIndex((r) => r.name === 'Dead hang')

  expect(review.rows[hang]).toMatchObject({ canKeep: false, blocking: true, initial: { choice: '', name: 'Dead hang (3)' } })
  expect(review.rows.find((r) => r.name === 'Bench press')?.initial.choice).toBe('mine')
  expect(review.rows.find((r) => r.name === 'Dumbbell row')?.initial.choice).toBe('author')

  for (const choice of ['', 'mine', 'both'] as const) {
    const choices = initial.with(hang, { choice, name: 'Bench press' })
    expect(resolveImport(review, choices).errors.has(hang)).toBe(true)
  }

  const result = resolveImport(review, initial.with(hang, { choice: 'both', name: initial[hang].name }))

  expect(result.errors.size).toBe(0)
  expect(incompatibleTitles(result.program, result.records.exerciseData)).toEqual([])
  expect(result.records.exerciseData['Dead hang']).toBe(records.exerciseData['Dead hang'])
  expect(result.records.exerciseData['Dead hang (3)']).toMatchObject({ trackingMode: 'Time', bodyWeightRate: 100 })
  expect(publicProgram(result.program).exerciseData?.['Dead hang (3)']).toBeDefined()
  expect(result.records.sessions).toBe(records.sessions)
  expect(incompatibleTitles(item, {})).toContain('Dead hang')
  const renamed = renamePrograms([item], 'Dead hang', 'Bench press')

  expect(programsSchema.safeParse(renamed.programs).success).toBe(true)
  expect(incompatibleTitles(renamed.programs[0], records.exerciseData)).toContain('Bench press')
})

test('import reserves the first new name and applies later conversions to the earlier results', () => {
  const item = localProgram(example('strength-foundation'), id)
  const records = { sessions: [], templates: [], exerciseData: {} }
  const comparison = compareImport(item, records, [])
  const choices = comparison.rows.map((row) => row.initial)

  const first = { choice: 'both', name: 'Spare' } as const
  const result = resolveImport(comparison, choices.with(0, first).with(1, first))

  expect([...result.errors]).toEqual([1])
  expect(result.records.exerciseData.Spare).toEqual(comparison.rows[0].author)
  expect(result.records.exerciseData).not.toHaveProperty(comparison.rows[1].name)
  expect(result.records.exerciseData[comparison.rows[2].name]).toEqual(comparison.rows[2].author)
  expect(comparison.reserved.has('Spare')).toBe(false)
  expect(records.exerciseData).toEqual({})
})

test('a repeated movement counts each occurrence but only one step and preserves untouched steps', () => {
  const program = localProgram(example('upper-lower'), id)
  const first = program.steps[0]
  const exercise = first.exercises[0]
  first.exercises.push({ ...exercise, id: id(), sets: exercise.sets.map((set) => ({ ...set, id: id() })) })

  const preview = renamePrograms([program], exercise.title, 'New title')

  expect(preview.occurrences).toBe(2)
  expect(preview.steps).toBe(1)
  expect(preview.programs[0].steps[1]).toBe(program.steps[1])
  expect(preview.programs[0].steps[0].exercises.filter(({ title }) => title === 'New title')).toHaveLength(2)
})
