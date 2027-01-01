import { expect, test } from 'bun:test'

import { copyTemplateToSession } from '@/app/workouts/copy-template-to-session'
import { appendTemplate, copyToTemplate } from '@/app/workouts/copy-to-template'
import { progress, reviewPosition } from '@/app/workouts/sequences/follow'
import { readProgram } from '@/shared/programs/format'
import { localProgram, publicProgram } from '@/shared/programs/program'
import { changeMembership, sequenceRows, validSequences } from '@/shared/sequences'

const plan = () =>
  readProgram({
    format: 'DYELryProgram',
    version: 1,
    title: 'Finishers',
    steps: [
      {
        title: 'Upper',
        exercises: ['Press', 'Row'].map((title) => ({
          title,
          sets: [
            { weight: [40, 50], reps: 8 },
            { weight: 30, reps: 'max' },
          ],
        })),
        sequences: [
          {
            title: 'Press and row',
            groups: [
              { title: 'Together', kind: 'superset' },
              { title: 'Press', kind: 'drop' },
              { title: 'Row', kind: 'drop' },
            ],
            order: [1, 2].flatMap((exercise) =>
              [1, 2].map((set) => ({
                exercise,
                set,
                entry: exercise === 2 && set === 2,
                groups: [1, exercise + 1],
                round: 1,
              })),
            ),
          },
        ],
      },
    ],
  })

const ids = () => {
  let n = 0
  return () => String(++n)
}

test('a shared pair of drops keeps three groups, one entry point and independent targets across copies', () => {
  const id = ids()
  const file = plan()
  const stored = localProgram(file, id)
  const shared = readProgram(JSON.parse(JSON.stringify(publicProgram(stored))))

  expect(shared.steps[0].sequences).toEqual(file.steps[0].sequences)
  const session = copyTemplateToSession(localProgram(shared, id).steps[0], id)
  const rows = sequenceRows(session, session.sequences![0])

  expect(rows.map((r) => r.groups.map((g) => g.title))).toEqual([
    ['Together', 'Press'],
    ['Together', 'Press'],
    ['Together', 'Row'],
    ['Together', 'Row'],
  ])

  expect(rows.map((r) => r.entry)).toEqual([false, false, false, true])
  const full = copyToTemplate(session, id, 'copy', { mode: 'original' })
  const twice = appendTemplate(session, full, id, true)

  expect(validSequences(twice)).toBe(true)
  const [a, b] = twice.sequences!

  expect(a.id).not.toBe(b.id)
  expect(new Set([...a.groups, ...b.groups].map((g) => g.id)).size).toBe(6)
  const other = sequenceRows(twice, b)
  const weight = rows[0].set.prescription!.weight
  if (!Array.isArray(weight)) throw Error('Missing range')
  weight[0] = 41

  expect(other[0].set.prescription!.weight).toEqual([40, 50])
  expect(stored.steps[0].exercises[0].sets[0].prescription!.weight).toEqual([40, 50])
  const partial = copyToTemplate(session, id, 'copy', { mode: 'structure', selected: [rows[0].exerciseID] })

  expect(validSequences(partial)).toBe(true)
  expect(partial.sequences![0].order.map((p) => p.entry)).toEqual([false, true])
  expect(partial.sequences![0].groups.map((g) => g.title)).toEqual(['Together', 'Press'])
  expect(partial.exercises![0].sets![0].prescription).toBeUndefined()
})

test('ending one copy early keeps pending actuals and releases only its unstarted positions', () => {
  const id = ids()
  const step = localProgram(plan(), id).steps[0]
  const workout = appendTemplate(copyTemplateToSession(step, id), step, id, true)
  const [first, second] = workout.sequences!
  const rows = sequenceRows(workout, first)
  Object.assign(rows[0].set, { planned: false, start: new Date(10), end: new Date(20) })
  const change = changeMembership(workout, { end: first.id })

  expect(change.singles.map((g) => g.title)).toEqual(['Together', 'Press'])

  const ended = {
    ...workout,
    sequences: changeMembership(
      workout,
      { end: first.id },
      change.singles.map((g) => g.id),
    ).sequences,
  }

  expect(validSequences(ended)).toBe(true)
  expect(ended.sequences![0].groups).toHaveLength(0)
  expect(ended.sequences![1]).toEqual(second)
  expect(reviewPosition(ended, rows[0], {})?.pending.map((p) => p.setID)).toEqual([rows[0].setID])
  expect(reviewPosition(ended, rows[1], {})).toBeUndefined()
  expect(rows[1].set.planned).toBe(true)
  expect(progress(ended, second, {}).next?.setID).toBe(second.order[0].setID)
  expect(step.sequences![0].order).toHaveLength(4)
})
