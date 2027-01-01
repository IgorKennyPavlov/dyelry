import { test, expect } from 'bun:test'

import { appendTemplate, copyToTemplate } from '@/app/workouts/copy-to-template'
import { suggestBodySet, suggestSet } from '@/app/workouts/set-editor/set-prefill'
import { prescriptionSchema, suggestedMetric } from '@/shared/prescription'
import type { ISessionProps } from '@/shared/types'
import { TEMPLATES } from '@/store/keys'
import { decodeWorkout } from '@/store/workout-json'

const first = { id: 'f', weight: 80, reps: 7, start: new Date(0), end: new Date(14000), comment: 'mine', prescription: { weight: 85, reps: 8 } }
const next = { id: 't', start: new Date(14500), end: new Date(45000) }

const session: ISessionProps = {
  id: 's',
  comment: 'note',
  guidance: 'hi',
  exercises: [
    { id: 'a', title: 'Lift', sets: [first, next] },
    { id: 'b', title: 'Hold', sets: [{ ...first, bodyLoad: { body: 97, kind: 'assisted', amount: 5 }, weight: undefined }] },
  ],
}

test('all target sources omit measurements and notes, append fresh copies and preserve the stored target', () => {
  let counter = 0

  const id = () => String(counter++)
  const select = (mode: 'structure' | 'recorded' | 'original') => copyToTemplate(session, id, 'copy', { mode, selected: ['a'] })

  const original = select('original')

  expect(original.exercises).toHaveLength(1)
  expect(original.exercises?.[0].sets?.[0].prescription).toEqual({ weight: 85, reps: 8 })
  expect(original.comment).toBeUndefined()
  expect(select('structure').exercises?.[0].sets?.[0].prescription).toBeUndefined()
  expect(select('recorded').exercises?.[0].sets?.[0].prescription).toEqual({ weight: 80, reps: 7 })

  const template = copyToTemplate(session, id, 'copy', {
    mode: 'recorded',
    settings: { Hold: { trackingMode: 'Time', tensionPercentage: 100, bodyWeightRate: 100, loadingDistribution: {} } },
  })

  expect(template.exercises?.[1].sets?.[0].prescription).toEqual({ duration: 14, bodyLoad: { kind: 'assisted', amount: 5 } })
  const a = appendTemplate(template, original, id, false)
  const b = appendTemplate(a, original, id, false)

  expect(b.exercises).toHaveLength(4)
  expect(b.exercises?.[3].sets?.[0].id).not.toBe(b.exercises?.[2].sets?.[0].id)
  expect(() => decodeWorkout(JSON.stringify({ version: 3, state: { templates: [b] } }), TEMPLATES, 'template')).not.toThrow()
})

test('prescribed fields resolve independently, including open ranges, zero and disabled history', () => {
  const base = { session, exerciseID: 'a', timed: false, unilateral: false }
  const target = { ...next, prescription: { reps: 6 } }

  expect(suggestSet({ ...base, target })).toEqual({ weight: '80', reps: '6' })
  expect(suggestSet({ ...base, target, enabled: false })).toEqual({ weight: undefined, reps: '6' })
  expect(suggestSet({ ...base, target: { ...target, reps: 0 } })).toEqual({ weight: '80', reps: undefined })
  expect(suggestedMetric([80, null], '80')).toBe('80')
  expect(suggestedMetric([null, 80], '81')).toBeUndefined()
  expect(suggestedMetric('max', '50')).toBeUndefined()

  expect(suggestBodySet({ ...base, exerciseID: 'b', target: { ...next, prescription: { bodyLoad: { kind: 'assisted', amount: 'min' } } } })).toEqual({
    body: '97',
    kind: 'assisted',
    amount: undefined,
    reps: '7',
  })
})

test('rejects malformed plans before persisting', () => {
  for (const p of [
    { reps: [null, null] },
    { duration: [3, 2] },
    { weight: 'max' },
    { weight: 'max', reps: 'max' },
    { bodyLoad: { kind: 'weighted', amount: 'min' } },
    { reps: 1, duration: 1 },
    { weight: 1, bodyLoad: { kind: 'only' } },
  ]) {
    expect(prescriptionSchema.safeParse(p).success).toBe(false)
  }
})
