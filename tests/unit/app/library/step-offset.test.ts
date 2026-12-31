import { expect, test } from 'bun:test'

import { stepOffset } from '@/app/library/programs/step-offset'

test('keeps Next in view as enlarged text pushes the preceding steps below the fold', () => {
  const rows = new Map(Array.from({ length: 96 }, (_, i) => [i, { y: 180 + i * 200, height: 192 }] as const))
  expect(stepOffset(rows, 87, 620)).toBe(rows.get(85)?.y)
  expect(stepOffset(rows, 87, 410)).toBe(rows.get(86)?.y)
  expect(stepOffset(rows, 87, 370)).toBe(rows.get(87)?.y)
  expect(stepOffset(rows, 87, 120)).toBe(rows.get(87)?.y)
  expect(stepOffset(rows, 0, 410)).toBe(0)
  expect(stepOffset(rows, 1, 410)).toBe(rows.get(0)?.y)
  expect(stepOffset(rows, 1, 370)).toBe(rows.get(1)?.y)
  expect(stepOffset(rows, 1, 0)).toBeUndefined()
  expect(stepOffset(new Map(), 1, 410)).toBeUndefined()
})
