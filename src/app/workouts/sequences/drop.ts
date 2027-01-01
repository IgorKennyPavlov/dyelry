import { produce } from 'immer'
import { z } from 'zod'

import { prescriptionSchema, type TPrescription } from '@/shared/prescription'
import { sequenceSchema, validSequences } from '@/shared/sequences'
import type { ISessionProps, ISetProps } from '@/shared/types'

export const stagesSchema = z.array(prescriptionSchema).min(2)

export const stageSet = (p: TPrescription, id: string): ISetProps => ({
  id,
  ...(p.side && { side: p.side }),
  ...(Object.keys(p).length && { prescription: prescriptionSchema.parse(p) }),
})

export const addDrop = (workout: ISessionProps, exerciseID: string, title: string, targets: TPrescription[], createID: () => string) => {
  const stages = stagesSchema.parse(targets).map((p) => stageSet(p, createID()))
  const group = createID()

  const sequence = sequenceSchema.parse({
    title,
    id: createID(),
    groups: [{ id: group, kind: 'drop', title }],
    order: stages.map(({ id }, i) => ({ exerciseID, setID: id, entry: i === stages.length - 1, groups: [group] })),
  })

  const exercises = produce(workout.exercises ?? [], (draft) => {
    const exercise = draft.find((item) => item.id === exerciseID)
    if (!exercise) throw new Error('Invalid drop set')

    exercise.sets ??= []
    exercise.sets.push(...stages)
  })

  const next = { ...workout, exercises, sequences: [...(workout.sequences ?? []), sequence] }
  if (!validSequences(next)) throw new Error('Invalid drop set')

  return next
}
