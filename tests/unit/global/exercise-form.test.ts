import { expect, test } from 'bun:test'

import { exerciseFormSchema } from '../../../src/global/schemas'

test('exercise titles require visible text and retain exact spelling on comment edits', () => {
  expect(exerciseFormSchema.safeParse({ title: '   ', comment: '' }).success).toBe(false)
  const draft = { title: '  Жим  ', comment: 'Updated' }
  expect(exerciseFormSchema.parse(draft)).toEqual(draft)
})
