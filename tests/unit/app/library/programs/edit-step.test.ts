import { expect, test } from 'bun:test'

import { editStep, invalidSetLabel } from '@/app/library/programs/edit-step'
import { programsSchema, type TProgram } from '@/shared/programs/program'

const program: TProgram = {
  id: 'program',
  title: 'Plan',
  next: 0,
  requirements: { Press: { unilateral: false }, Row: {} },
  steps: [
    {
      id: 'first',
      title: 'First',
      taken: true,
      exercises: [
        { id: 'press', title: 'Press', sets: [{ id: 'a' }], originalRequirement: { unilateral: true } },
        { id: 'row', title: 'Row', sets: [{ id: 'b', prescription: { reps: 8 } }] },
      ],
    },
    { id: 'last', title: 'Last', taken: false, exercises: [{ id: 'row2', title: 'Row', sets: [{ id: 'c' }] }] },
  ],
}
const first = program.steps[0]
const form = { title: ' Day 1 ', days: '2', guidance: 'Rest', exercises: first.exercises }

test('editing a step keeps unedited exercises, definitions and other steps by reference', () => {
  const edited = editStep(program, first, form, {})

  expect(edited.steps[0]).toMatchObject({ title: 'Day 1', taken: true, guidance: 'Rest', restDaysAfter: 2 })
  expect(edited.steps[0].exercises).toBe(first.exercises)
  expect(edited.requirements).toBe(program.requirements)
  expect(edited.steps[1]).toBe(program.steps[1])
  expect(first.title).toBe('First')
  expect(programsSchema.safeParse([editStep(program, first, { ...form, days: '-1' }, {})]).success).toBe(false)
})

test('renaming a step exercise replaces only its requirements and checks the first incompatible set', () => {
  const exercises = [{ ...first.exercises[0], title: ' Hang ' }, first.exercises[1]]
  const timed = { trackingMode: 'Time' as const, tensionPercentage: 75, loadingDistribution: {} }
  const edited = editStep(program, first, { ...form, exercises }, { Hang: timed })

  expect(edited.steps[0].exercises[0].title).toBe('Hang')
  expect(edited.steps[0].exercises[0].originalRequirement).toBeUndefined()
  expect(first.exercises[0].originalRequirement).toEqual({ unilateral: true })
  expect(edited.steps[0].exercises[1]).toBe(first.exercises[1])
  expect(Object.keys(edited.requirements).sort()).toEqual(['Hang', 'Row'])
  expect(edited.requirements.Hang.trackingMode).toBe('Time')
  expect(edited.requirements.Row).toBe(program.requirements.Row)
  expect(invalidSetLabel(exercises, { Row: timed })).toBe('2. Row #1')
  expect(programsSchema.safeParse([edited]).success).toBe(true)
})
