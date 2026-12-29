import { expect, test } from 'bun:test'

import { setFormSchema, timedSetFormSchema } from '@/shared/schemas'

test('both decimal separators preserve fine weight increments in either mode', () => {
  for (const weight of ['7,125', '7.125']) {
    const draft = { weight, comment: '' }
    expect(timedSetFormSchema.parse(draft)).toEqual({ weight: 7.125, comment: '' })
    expect(setFormSchema.parse({ ...draft, reps: '0' })).toEqual({ weight: 7.125, reps: 0, comment: '' })
  }
})

test('legacy null, zero and absent metrics remain distinct', () => {
  expect(setFormSchema.parse({ weight: null, reps: '0', comment: '' })).toEqual({ weight: null, reps: 0, comment: '' })
  expect(timedSetFormSchema.safeParse({ comment: '' }).success).toBe(false)
  expect(timedSetFormSchema.safeParse({ weight: '0', reps: '1', comment: '' }).success).toBe(false)
  for (const weight of [' ', '7,1.2', ',', '0x10', 'Infinity']) {
    expect(setFormSchema.safeParse({ weight, reps: '1', comment: '' }).success).toBe(false)
  }
})
