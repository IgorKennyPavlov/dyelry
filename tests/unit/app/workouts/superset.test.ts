import { test, expect } from 'bun:test'

import { copyTemplateToSession } from '@/app/workouts/copy-template-to-session'
import { progress } from '@/app/workouts/sequences/follow'
import { addSuperset } from '@/app/workouts/sequences/superset'
import { changeMembership, sequenceRows, validSequences } from '@/shared/sequences'

let id = 0

const next = () => String(++id)

const base = { id: 't', exercises: [{ id: 'w', title: 'Press', sets: [{ id: 'warmup1' }, { id: 'warmup2' }] }] }
const press = { title: 'Press', targets: [{ weight: 80, reps: 8 }] }
const row = { title: 'Row', targets: [{ weight: 30, reps: 10 }] }

test('expands explicit positions and keeps repeated rows in one fresh Exercise', () => {
  const plan = addSuperset(base, { title: 'Pair', rounds: 3, rows: [press, row, row] }, {}, next, 'Drop')
  expect(plan.exercises.map((e) => e.sets?.length)).toEqual([2, 3, 6])
  const seq = plan.sequences[0]

  expect(seq.order.filter((p) => p.entry)).toHaveLength(3)
  expect(sequenceRows(plan, seq).map((r) => r.number)).toEqual([1, 1, 2, 2, 3, 4, 3, 5, 6])
  expect(seq.order.every((p) => p.exerciseID !== 'w')).toBe(true)
  const after = changeMembership(plan, { exerciseID: plan.exercises[1].id })

  expect(after.sequences?.[0].order).toHaveLength(6)
  expect(after.affected).toHaveLength(3)
  expect(validSequences({ ...plan, sequences: after.sequences })).toBe(true)
})

test('three rounds with three drop stages yield fifteen independent sets and four groups', () => {
  const plan = addSuperset(
    base,
    { title: 'Trio', rounds: 3, rows: [press, { title: 'Raise', targets: [{ weight: 12 }, { weight: 10 }, { weight: 8 }] }, row] },
    {},
    next,
    'Drop',
  )

  const session = copyTemplateToSession(plan, next)
  const seq = session.sequences![0]

  expect(seq.order).toHaveLength(15)
  expect(seq.groups).toHaveLength(4)
  expect(seq.order.filter((p) => p.entry).map((p) => p.round)).toEqual([1, 2, 3])
  expect(progress(session, seq, {}).next?.exercise.title).toBe('Press')
  expect(session.exercises![2].sets![1].prescription).not.toBe(session.exercises![2].sets![4].prescription)
})
