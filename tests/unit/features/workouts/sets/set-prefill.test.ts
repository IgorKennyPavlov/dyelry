import { expect, test } from 'bun:test'

import { suggestBodySet, suggestSet } from '../../../../../src/features/workouts/sets/set-prefill'
import type { ISetProps } from '../../../../../src/global/types'

const row = (end: number, fields: Partial<ISetProps> = {}): ISetProps => ({
  id: String(end),
  start: new Date(end - 1),
  end: new Date(end),
  weight: end,
  reps: 9,
  ...fields,
})
const session = (id: string, sets: ISetProps[]) => ({ id, exercises: sets.map((set) => ({ id: set.id, title: 'Curl', sets: [set] })) })
const target = { id: 'new', start: new Date(100), end: new Date(120) }
const request = {
  target,
  title: 'Curl',
  sessionID: 'today',
  exerciseID: 'new',
  timed: false,
  unilateral: false,
  sessions: [session('older', [row(99)]), session('today', [row(80), row(50)])],
}

test('prioritizes this session across repeated exercises then ranks by actual end', () => {
  expect(suggestSet(request)).toEqual({ source: 'sameSession', weight: '80', reps: '9' })
  expect(suggestSet({ ...request, title: 'curl' })).toBeUndefined()
})
test('skips invalid and incomplete sets and accepts zero at the cutoff', () => {
  const sessions = [session('today', [row(100, { weight: 0, reps: 0 }), row(101), row(99, { planned: true }), row(98, { end: undefined })])]
  expect(suggestSet({ ...request, sessions })?.weight).toBe('0')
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
  expect(suggestSet({ ...request, sessions: [session('today', invalid)] })).toBeUndefined()
})
test('requires the selected side and falls back to older matching history', () => {
  const options = {
    ...request,
    unilateral: true,
    sessions: [
      session('today', [row(90), row(70, { side: 'Right', weight: 22.5, reps: 11 })]),
      session('older', [row(60, { side: 'Left', weight: 20 })]),
    ],
  }
  expect(suggestSet(options)).toBeUndefined()
  expect(suggestSet({ ...options, side: 'Left' })).toEqual({ source: 'previousSession', weight: '20', reps: '9' })
  expect(suggestSet({ ...options, side: 'Right' })).toEqual({ source: 'sameSession', weight: '22.5', reps: '11' })
  expect(suggestSet({ ...options, side: 'Left', sessions: options.sessions.slice(0, 1) })).toBeUndefined()
})
test('protects explicit, partial and legacy details', () => {
  for (const fields of [{ weight: 0 }, { weight: null }, { reps: 1 }, { reps: null }, { comment: 'note' }, { planned: true }, { end: undefined }]) {
    expect(suggestSet({ ...request, target: { ...target, ...fields } })).toBeUndefined()
  }
})
test('Time accepts weight alone and never suggests reps', () => {
  expect(suggestSet({ ...request, timed: true, sessions: [session('today', [row(50, { reps: undefined })])] })).toEqual({
    source: 'sameSession',
    weight: '50',
  })
})

test('set IDs are scoped to their owning exercise', () => {
  const sessions = [
    {
      id: 'today',
      exercises: [
        { id: 'first', title: 'Curl', sets: [row(50, { id: 'new', weight: 15, reps: 8 })] },
        { id: 'second', title: 'Curl', sets: [row(60, { id: 'new' })] },
      ],
    },
  ]
  expect(suggestSet({ ...request, sessions, exerciseID: 'second' })).toEqual({ source: 'sameSession', weight: '15', reps: '8' })
})

test('body measurements cross exercises while adjustments and reps respect the selected side', () => {
  const options = {
    ...request,
    unilateral: true,
    sessions: [
      { id: 'today', exercises: [{ id: 'a', title: 'Dip', sets: [row(80, { weight: undefined, bodyLoad: { kind: 'only', body: 81 } })] }] },
      session('older', [
        row(95, { side: 'Left', weight: undefined, bodyLoad: { kind: 'weighted', amount: 15, body: 80 } }),
        row(96, { side: 'Right', weight: undefined, bodyLoad: { kind: 'assisted', amount: 10, body: 78 } }),
        row(98, { side: 'Left', weight: 88, reps: 11 }),
      ]),
    ],
  }
  expect(suggestBodySet(options)).toEqual({ bodySource: 'sameSession', body: '81' })
  expect(suggestBodySet({ ...options, side: 'Left' })).toEqual({
    bodySource: 'sameSession',
    body: '81',
    adjustmentSource: 'previousSession',
    repsSource: 'previousSession',
    kind: 'weighted',
    amount: '15',
    reps: '11',
  })
  expect(suggestBodySet({ ...options, side: 'Right', timed: true })).toEqual({
    bodySource: 'sameSession',
    body: '81',
    adjustmentSource: 'previousSession',
    kind: 'assisted',
    amount: '10',
  })
  expect(suggestBodySet({ ...options, side: 'Left', target: { ...target, weight: 90 } })).toBeUndefined()
})
test('only is explicit and overrides old adjustments, even when reps come from an earlier set', () => {
  const sessions = [
    session('today', [
      row(80, { weight: undefined, bodyLoad: { kind: 'weighted', body: 82, amount: 12 } }),
      row(90, { weight: undefined, reps: undefined, bodyLoad: { kind: 'only', body: 84 } }),
      row(98, { weight: undefined, planned: true, bodyLoad: { kind: 'only', body: 85 } }),
      row(105, { weight: undefined, bodyLoad: { kind: 'only', body: 86 } }),
    ]),
  ]
  expect(suggestBodySet({ ...request, sessions })).toEqual({
    bodySource: 'sameSession',
    adjustmentSource: 'sameSession',
    body: '84',
    kind: 'only',
    repsSource: 'sameSession',
    reps: '9',
  })
  expect(suggestBodySet({ ...request, sessions, target: { ...target, reps: 12 } })).toEqual({
    bodySource: 'sameSession',
    adjustmentSource: 'sameSession',
    body: '84',
    kind: 'only',
  })
})
