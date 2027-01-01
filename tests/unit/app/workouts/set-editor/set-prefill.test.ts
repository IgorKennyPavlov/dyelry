import { expect, test } from 'bun:test'

import { suggestBodySet, suggestSet } from '@/app/workouts/set-editor/set-prefill'
import type { ISetProps } from '@/shared/types'

const row = (end: number, fields: Partial<ISetProps> = {}): ISetProps => ({
  id: String(end),
  start: new Date(end - 1),
  end: new Date(end),
  weight: end,
  reps: 9,
  ...fields,
})

const session = (sets: ISetProps[], other: ISetProps[] = []) => ({
  id: 'today',
  exercises: [
    { id: 'first', title: 'Curl', sets: other },
    { id: 'current', title: 'Curl', sets },
  ],
})
const target = { id: 'new', start: new Date(100), end: new Date(120) }
const request = {
  target,
  exerciseID: 'current',
  timed: false,
  unilateral: false,
  session: session([row(80), row(50)], [row(99)]),
}

test('ranks by actual end only within the current Exercise, even with repeated titles', () => {
  expect(suggestSet(request)).toEqual({ weight: '80', reps: '9' })
  expect(suggestSet({ ...request, exerciseID: 'first' })).toEqual({ weight: '99', reps: '9' })
  expect(suggestSet({ ...request, session: session([], [row(99)]) })).toBeUndefined()
  expect(suggestSet({ ...request, exerciseID: 'missing' })).toBeUndefined()
})

test('skips invalid and incomplete sets and accepts zero at the cutoff', () => {
  const eligible = session([row(100, { weight: 0, reps: 0 }), row(101), row(99, { planned: true }), row(98, { end: undefined })])
  expect(suggestSet({ ...request, session: eligible })).toEqual({ weight: '0', reps: '0' })
  const invalid = [
    row(101),
    row(99, { start: new Date(105) }),
    row(98, { end: new Date(NaN) }),
    row(97, { weight: null }),
    row(96, { reps: null }),
    row(95, { reps: undefined }),
    row(94, { id: 'new' }),
    row(93, { planned: true }),
    row(92, { end: undefined }),
  ]

  expect(suggestSet({ ...request, session: session(invalid) })).toBeUndefined()
})

test('requires a matching side in this Exercise even when another Curl has that side', () => {
  const options = {
    ...request,
    unilateral: true,
    session: session([row(90), row(70, { side: 'Right', weight: 22.5, reps: 11 })], [row(60, { side: 'Left', weight: 20 })]),
  }
  expect(suggestSet(options)).toBeUndefined()
  expect(suggestSet({ ...options, side: 'Left' })).toBeUndefined()
  expect(suggestSet({ ...options, side: 'Right' })).toEqual({ weight: '22.5', reps: '11' })

  expect(suggestSet({ ...options, side: 'Left', session: session([row(80, { side: 'Left' }), row(90, { side: 'Right' })]) })).toEqual({
    weight: '80',
    reps: '9',
  })
})

test('protects explicit, partial and legacy details', () => {
  for (const fields of [{ weight: 0 }, { weight: null }, { reps: 1 }, { reps: null }, { comment: 'note' }, { planned: true }, { end: undefined }]) {
    expect(suggestSet({ ...request, target: { ...target, ...fields } })).toBeUndefined()
  }
})

test('Time accepts weight alone and never suggests reps', () => {
  expect(suggestSet({ ...request, timed: true, session: session([row(50, { reps: undefined })]) })).toEqual({ weight: '50' })
})

test('a new Exercise starts blank after a drop while another set in the same Exercise uses the latest load', () => {
  const drops = [row(50, { weight: 80 }), row(60, { weight: 60 }), row(70, { weight: 40, reps: 10 })]
  const options = { ...request, session: session([], drops) }

  expect(suggestSet(options)).toBeUndefined()
  expect(suggestSet({ ...options, exerciseID: 'first' })).toEqual({ weight: '40', reps: '10' })
})

test('only body weight crosses Exercise boundaries, even with duplicate titles and set IDs', () => {
  const other = [row(99, { id: 'new', weight: undefined, bodyLoad: { kind: 'assisted', amount: 13, body: 81 }, reps: 17, side: 'Left' })]
  const local = [
    row(95, { side: 'Left', weight: undefined, bodyLoad: { kind: 'weighted', amount: 15, body: 80 } }),
    row(96, { side: 'Right', weight: undefined, bodyLoad: { kind: 'assisted', amount: 10, body: 78 } }),
    row(98, { side: 'Left', weight: 88, reps: 11 }),
  ]

  const options = { ...request, unilateral: true, session: session(local, other) }

  expect(suggestBodySet(options)).toEqual({ body: '81' })
  expect(suggestBodySet({ ...options, side: 'Left', session: session([], other) })).toEqual({ body: '81' })
  expect(suggestBodySet({ ...options, side: 'Left' })).toEqual({ body: '81', kind: 'weighted', amount: '15', reps: '11' })
  expect(suggestBodySet({ ...options, side: 'Right', timed: true })).toEqual({ body: '81', kind: 'assisted', amount: '10' })
  expect(suggestBodySet({ ...options, side: 'Left', target: { ...target, weight: 90 } })).toBeUndefined()
})

test('an earlier body measurement from a different Movement is reusable only in its own Session', () => {
  const dip = { id: 'dip', title: 'Dip', sets: [row(80, { weight: undefined, bodyLoad: { kind: 'only' as const, body: 84 } })] }
  const otherSession = { id: 'yesterday', exercises: [dip, ...session([]).exercises] }

  expect(suggestBodySet({ ...request, session: otherSession })).toEqual({ body: '84' })
  expect(suggestBodySet({ ...request, session: session([]) })).toBeUndefined()
})

test('only is explicit and overrides old adjustments, even when reps come from an earlier set', () => {
  const options = {
    ...request,
    session: session([
      row(80, { weight: undefined, bodyLoad: { kind: 'weighted', body: 82, amount: 12 } }),
      row(90, { weight: undefined, reps: undefined, bodyLoad: { kind: 'only', body: 84 } }),
      row(98, { weight: undefined, planned: true, bodyLoad: { kind: 'only', body: 85 } }),
      row(105, { weight: undefined, bodyLoad: { kind: 'only', body: 86 } }),
    ]),
  }

  expect(suggestBodySet(options)).toEqual({ body: '84', kind: 'only', reps: '9' })
  expect(suggestBodySet({ ...options, target: { ...target, reps: 12 } })).toEqual({ body: '84', kind: 'only' })
  expect(suggestBodySet({ ...options, target: { ...target, bodyLoad: { kind: 'only', body: 87 } } })).toEqual({ reps: '9' })
})
