import { expect, test } from 'bun:test'

import { copyToTemplate } from '@/features/workouts/copy-to-template'
import { Feels, Sides } from '@/global/constants'

test('saved copies retain only template fields and refresh every ID', () => {
  const set = {
    id: 'set',
    weight: 0,
    reps: null,
    side: Sides.Left,
    start: new Date(1000),
    end: new Date(2000),
    feels: Feels.Hard,
    planned: true,
    comment: 'set notes',
  }
  const source = {
    id: 'source',
    title: 'A',
    comment: 'notes',
    exercises: [{ id: 'exercise', title: 'Row', comment: 'cue', sets: [set] }],
  }
  const original = JSON.stringify(source)
  let nextID = 0
  const createID = () => String(++nextID)
  const copy = copyToTemplate(source, createID, 'копия')
  const exercise = copy.exercises?.[0]
  const copiedSet = exercise?.sets?.[0]
  expect(new Set([copy.id, exercise?.id, copiedSet?.id])).toEqual(new Set(['1', '2', '3']))
  expect(copy).toStrictEqual({
    id: copy.id,
    title: 'A(копия)',
    exercises: [{ id: expect.any(String), title: 'Row', sets: [{ id: expect.any(String), weight: 0, reps: null, side: Sides.Left }] }],
  })
  expect(JSON.stringify(source)).toBe(original)
  expect(copyToTemplate({ id: 'blank' }, createID, 'copy')).toEqual({ id: '4', title: '(copy)' })
})
