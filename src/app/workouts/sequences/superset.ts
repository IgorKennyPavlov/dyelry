import { z } from 'zod'

import { stageSet } from './drop'

import { configuration, type TMovements } from '@/shared/movements'
import { compatible, prescriptionSchema } from '@/shared/prescription'
import { sequenceSchema, validSequences, type TSequence, type TGroup } from '@/shared/sequences'
import type { IExerciseProps, ISessionProps } from '@/shared/types'

const row = z.strictObject({ title: z.string().trim().min(1), targets: z.array(prescriptionSchema).nonempty() })
export const supersetSchema = z.strictObject({ title: z.string().trim().min(1), rounds: z.number().int().positive(), rows: z.array(row).min(2) })

export type TRoundDraft = z.infer<typeof row>
type TPlan = z.infer<typeof supersetSchema>

export const addSuperset = (workout: ISessionProps, plan: TPlan, settings: TMovements, createID: () => string, dropLabel: string) => {
  const { title, rounds, rows } = supersetSchema.parse(plan)
  const exercises = new Map<string, IExerciseProps>()
  const outer: TGroup = { id: createID(), title, kind: 'superset' }
  const seq: TSequence = { id: createID(), title, order: [], groups: [outer] }

  rows.forEach(({ title, targets }) => {
    if (!targets.every((p) => !p.side && compatible(p, configuration(settings, title)))) throw new Error('Invalid movement targets')
    if (!exercises.has(title)) exercises.set(title, { id: createID(), title, sets: [] })
  })

  Array.from({ length: rounds }, (_, i) => i + 1).forEach((round) => {
    rows.forEach(({ title, targets }, index) => {
      const exercise = exercises.get(title)!
      const groups = [outer.id]
      if (targets.length > 1) {
        const id = createID()
        seq.groups.push({ id, title: dropLabel + ' · ' + title + ' · ' + round, kind: 'drop' })
        groups.push(id)
      }

      targets.forEach((target, i) => {
        const set = stageSet(target, createID())
        exercise.sets!.push(set)
        seq.order.push({ exerciseID: exercise.id, setID: set.id, entry: index === rows.length - 1 && i === targets.length - 1, round, groups })
      })
    })
  })

  const next = {
    ...workout,
    exercises: [...(workout.exercises ?? []), ...exercises.values()],
    sequences: [...(workout.sequences ?? []), sequenceSchema.parse(seq)],
  }
  if (!validSequences(next)) throw new Error('Invalid superset')

  return next
}
