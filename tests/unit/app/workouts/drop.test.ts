import { test, expect } from 'bun:test'

import { getReport } from '@/app/progress/report/workload'
import { copyTemplateToSession } from '@/app/workouts/copy-template-to-session'
import { addDrop } from '@/app/workouts/sequences/drop'
import { changeMembership } from '@/shared/sequences'

let id = 0

const next = () => String(++id)

test('a drop has individual corrections, timing and rest with one result request', () => {
  const targets = [
    { weight: 80, reps: 8 },
    { weight: 60, reps: 6 },
    { weight: 40, reps: 10 },
  ]

  const plan = addDrop({ id: 't', exercises: [{ id: 'a', title: 'Lift', sets: [{ id: 'warmup' }] }] }, 'a', 'Drop', targets, next)

  expect(plan.sequences[0].order.map((p) => p.entry)).toEqual([false, false, true])
  const session = copyTemplateToSession(plan, next)
  const sets = session.exercises![0].sets!.slice(1)
  sets.forEach((set, i) => Object.assign(set, targets[i], { start: new Date(40000 * i), end: new Date(40000 * i + 22000), planned: undefined }))
  const data = { Lift: { loadingDistribution: { Pecs: 100 }, tensionPercentage: 75 } }

  const report = () => getReport([session], data)

  expect(report().count).toBe(3)
  expect(report().muscles[0].volume).toEqual([1400, 1400])
  expect(report().muscles).toEqual(getReport([{ ...session, sequences: undefined }], data).muscles)
  sets[1].reps = 5

  expect(report().muscles[0].volume).toEqual([1340, 1340])
  expect(Number(sets[1].end)).toBe(62000)
  expect(sets[1].prescription?.reps).toBe(6)
  expect(changeMembership(session, { exerciseID: session.exercises![0].id }).sequences).toEqual([])
})
