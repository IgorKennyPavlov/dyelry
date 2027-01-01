import { expect, test } from 'bun:test'

import { bodyLoadSchema, effectiveLoad, reportWeight } from '@/shared/body-load'
import { movementImpact } from '@/shared/movement-impact'
import type { ISetProps } from '@/shared/types'

const sets: ISetProps[] = [
  { id: 'plain', bodyLoad: { kind: 'only', body: 80 } },
  { id: 'belt', bodyLoad: { kind: 'weighted', body: 80, amount: 10 } },
  { id: 'machine', bodyLoad: { kind: 'assisted', body: 80, amount: 10 } },
  { id: 'recorded', weight: -15 },
]
test('only body weight uses the current percentage', () => {
  expect(sets.map((s) => reportWeight(s, 65))).toEqual([52, 62, 42, -15])
  expect(reportWeight(sets[1], 70)).toBe(66)
  expect(reportWeight(sets[1])).toBeUndefined()
  expect(effectiveLoad({ kind: 'only', body: 81.25 }, 62.5)).toBe(50.78125)
})
test('ordinary weights keep their sign and zero while planned and missing loads stay unavailable', () => {
  expect(reportWeight(sets[3], 50)).toBe(-15)
  expect(reportWeight({ id: 'zero', weight: 0 }, 50)).toBe(0)
  expect(reportWeight({ id: 'blank', weight: null }, 50)).toBeUndefined()
  expect(reportWeight({ id: 'missing' }, 50)).toBeUndefined()
  expect(reportWeight({ id: 'planned', planned: true, weight: 80 }, 50)).toBeUndefined()
})
test('zero is a measurement and excess assistance stays visible but excluded', () => {
  const set: ISetProps = { id: 'a', bodyLoad: { kind: 'assisted', body: 80, amount: 55 } }
  expect(effectiveLoad(set.bodyLoad!, 65)).toBe(-3)
  expect(reportWeight(set, 65)).toBeUndefined()
  expect(reportWeight(set, 68.75)).toBe(0)
  expect(reportWeight(set, 70)).toBe(1)
})
test('exact titles convert together without rewriting source data', () => {
  const sessions = [{ id: 's', exercises: ['Dip', 'dip', 'Dip'].map((title, i) => ({ id: String(i), title, sets })) }]
  const change = movementImpact(
    { sessions, templates: [], exerciseData: { Dip: { tensionPercentage: 75, bodyWeightRate: 65, loadingDistribution: {} } } },
    { source: 'Dip' },
  )

  expect(change.affected).toHaveLength(6)
  expect(change.affected[0].weight).toBe(52)
  const exercises = change.sessions[0].exercises!
  expect(exercises[0].sets).toEqual([{ id: 'plain', weight: 52 }, { id: 'belt', weight: 62 }, { id: 'machine', weight: 42 }, sets[3]])
  expect(exercises[1]).toBe(sessions[0].exercises[1])
  expect(sessions[0].exercises[0].sets[0].bodyLoad?.body).toBe(80)
  expect(movementImpact(change, { source: 'Dip' }).affected).toHaveLength(0)
})
test('incomplete and contradictory measurements fail validation', () => {
  for (const input of [
    { body: 80 },
    { body: 80, kind: 'only', amount: 1 },
    { body: 80, kind: 'weighted', amount: 0 },
    { body: 80, kind: 'assisted', amount: -10 },
    { body: Infinity, kind: 'only' },
  ]) {
    expect(bodyLoadSchema.safeParse(input).success).toBe(false)
  }
})
