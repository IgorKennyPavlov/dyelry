import { expect, test } from 'bun:test'

import { TrackingModes, getDefaultTensionPercentage } from '@/global/constants'
import { exerciseDataFormSchema, setFormSchema, timedSetFormSchema } from '@/global/schemas'

test('set validation requires finite numeric input for newly entered metrics', () => {
  for (const weight of ['', '   ', 'unavailable', '1e309']) {
    expect(setFormSchema.safeParse({ weight, reps: '2', comment: '' }).success).toBe(false)
  }
  expect(setFormSchema.parse({ weight: '0', reps: '2', comment: '' })).toMatchObject({ weight: 0, reps: 2 })
})

test('requires a finite tension percentage from 0 to 100 at Save', () => {
  const form = { trackingMode: TrackingModes.Reps, bodyWeightRate: '', loadingDistribution: [] }
  for (const tensionPercentage of ['', '  ', '-0.1', '100.1', 'unavailable', 'Infinity', '1e309']) {
    expect(exerciseDataFormSchema.safeParse({ ...form, tensionPercentage }).success).toBe(false)
  }
  for (const [input, expected] of [
    ['0', 0],
    ['60', 60],
    ['100', 100],
    [' 12,5 ', 12.5],
  ] as const) {
    expect(exerciseDataFormSchema.parse({ ...form, tensionPercentage: input }).tensionPercentage).toBe(expected)
  }
  expect(getDefaultTensionPercentage(TrackingModes.Reps)).toBe(75)
  expect(getDefaultTensionPercentage(TrackingModes.Time)).toBe(100)
})

test('validates a timed set with load, effort, side and comment but no reps', () => {
  const draft = { weight: '97', feels: 'Ok', side: 'Left', comment: 'Hang' } as const
  expect(timedSetFormSchema.parse(draft)).toEqual({ ...draft, weight: 97 })
  expect(timedSetFormSchema.safeParse({ ...draft, weight: '' }).success).toBe(false)
})
