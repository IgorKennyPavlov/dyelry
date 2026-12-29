import { expect, test } from 'bun:test'

import { readBodyDraft } from '@/app/workouts/set-editor/body-draft'
import { bodyWeightRateSchema } from '@/shared/schemas'

test('hidden amounts never carry over and each external amount is strictly positive', () => {
  expect(readBodyDraft('only', '82,5', '10')).toEqual({ kind: 'only', body: 82.5 })
  expect(readBodyDraft('assisted', '80', '55')).toEqual({ kind: 'assisted', body: 80, amount: 55 })
  for (const amount of ['', '-1', '0', '1e309', 'bad']) expect(readBodyDraft('weighted', '80', amount)).toBeUndefined()
  expect(readBodyDraft('only', '')).toBeUndefined()
})
test('new rates use decimal points or commas within (0, 100]', () => {
  expect(bodyWeightRateSchema.parse('62,5')).toBe(62.5)
  expect(bodyWeightRateSchema.parse('100')).toBe(100)
  for (const rate of ['', '101', '0', '-5']) expect(bodyWeightRateSchema.safeParse(rate).success).toBe(false)
})
