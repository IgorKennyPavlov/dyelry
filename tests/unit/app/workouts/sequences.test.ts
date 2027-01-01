import { test, expect } from 'bun:test'

import { appendTemplate, copyToTemplate } from '@/app/workouts/copy-to-template'
import { progress, currentRest, reviewPosition } from '@/app/workouts/sequences/follow'
import { addSequenceGroup } from '@/app/workouts/sequences/sequence-group'
import { changeMembership, compact, keyOf, sequenceRows, validSequences, type TSequence } from '@/shared/sequences'
import { TEMPLATES } from '@/store/keys'
import { decodeWorkout } from '@/store/workout-json'

const seq: TSequence = {
  id: 'one',
  title: 'Finishers',
  groups: [
    { id: 'a', title: 'All', kind: 'superset' },
    { id: 'b', title: 'Inner', kind: 'drop' },
  ],
  order: [
    { exerciseID: 'A', setID: '1', entry: false, groups: ['a', 'b'] },
    { exerciseID: 'A', setID: '2', entry: false, groups: ['a', 'b'] },
    { exerciseID: 'B', setID: '1', entry: true, groups: ['a'] },
  ],
}

const workout = {
  id: 'old',
  exercises: [
    { id: 'A', title: 'Lift', sets: [{ id: '1' }, { id: '2' }] },
    { id: 'B', title: 'Lift', sets: [{ id: '1' }] },
  ],
  sequences: [seq],
}

let serial = 0

const id = () => String(++serial)

test('insertion remaps every ID, even for repeated titles and IDs in different exercises', () => {
  const full = appendTemplate(appendTemplate(workout, workout, id, false), workout, id, false)
  expect(full.sequences).toHaveLength(3)
  expect(validSequences(full)).toBe(true)
  expect(sequenceRows(full, full.sequences![2]).map((row) => row.exerciseNumber)).toEqual([5, 5, 6])
  const copy = copyToTemplate(workout, id, 'copy', { selected: ['A'] })

  expect(copy.sequences?.[0].order.map((p) => p.entry)).toEqual([false, true])
  expect(validSequences(copy)).toBe(true)
  expect(seq.order[1].entry).toBe(false)
})

test('rejects dangling or repeated membership, lost final entry and crossing groups', () => {
  const bad = [
    { ...seq, order: seq.order.slice(0, 1) },
    { ...seq, order: [...seq.order, seq.order[2]] },
    { ...seq, order: [{ ...seq.order[2], exerciseID: 'missing' }] },
    { ...seq, order: seq.order.map((p, i) => (i === 0 ? { ...p, groups: ['b'] } : p)) },
  ]

  for (const sequence of bad) {
    const candidate = { ...workout, sequences: [sequence] }
    expect(validSequences(candidate)).toBe(false)
    expect(() => decodeWorkout(JSON.stringify({ version: 3, state: { templates: [candidate] } }), TEMPLATES, 'backup')).toThrow()
  }

  expect(validSequences({ ...workout, sequences: [seq, { ...seq, id: 'two', groups: [] }] })).toBe(false)
})

test('ending or deleting trims only affected memberships and retains final entry', () => {
  const trial = {
    ...workout,
    exercises: [{ ...workout.exercises[0], sets: [{ id: '1', start: new Date(0), end: new Date(1) }, { id: '2' }] }, workout.exercises[1]],
  }

  expect(changeMembership(trial, { end: 'one' }).singles).toHaveLength(2)
  const changed = changeMembership(trial, { end: 'one' }, ['a'])

  expect(changed.sequences?.[0].order).toEqual([{ ...seq.order[0], entry: true, groups: ['b'] }])
  expect(seq.groups).toHaveLength(2)
  expect(changeMembership(trial, { exerciseID: 'A' }).sequences?.[0].groups).toHaveLength(1)
  expect(compact(seq, seq.order, ['b']).groups).toHaveLength(1)
})

test('resumes the first untimed position and keeps pending details in execution order after restart', () => {
  const trial = {
    ...workout,
    exercises: [
      {
        ...workout.exercises[0],
        sets: [
          { id: '1', start: new Date(1000), end: new Date(2000) },
          { id: '2', start: new Date(100), end: new Date(500) },
        ],
      },
      workout.exercises[1],
    ],
  }

  const first = progress(trial, seq, {})

  expect(first.pending.map((r) => r.setID)).toEqual(['2', '1'])
  expect(first.next?.exerciseID).toEqual('B')
  expect(currentRest([trial])?.id).toBe('1')
  expect(reviewPosition(trial, seq.order[1], {})?.remaining[0].setID).toBe('1')
  const active = { ...trial, exercises: [...trial.exercises.slice(0, 1), { ...workout.exercises[1], sets: [{ id: '1', start: new Date(4000) }] }] }

  expect(currentRest([active])).toBeUndefined()
  expect(progress(active, seq, {}).next?.set.start).toEqual(new Date(4000))
})

test('grouping changes only the selected positions and keeps the original sequence intact', () => {
  const grouped = addSequenceGroup(seq, [keyOf(seq.order[2])], 'Finish', 'c')

  expect(grouped.groups.at(-1)).toEqual({ id: 'c', title: 'Finish', kind: 'custom' })
  expect(grouped.order[2].groups).toEqual(['a', 'c'])
  expect(seq.order[2].groups).toEqual(['a'])
  expect(grouped.order[0]).toBe(seq.order[0])
  expect(grouped.order[1]).toBe(seq.order[1])
  expect(compact(grouped, grouped.order, ['c'])).toEqual(seq)
})
