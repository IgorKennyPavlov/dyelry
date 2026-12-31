import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'

import { programFileSchema, readProgram, estimateDays } from '@/shared/programs/format'
import { localProgram, publicProgram, programsSchema } from '@/shared/programs/program'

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
