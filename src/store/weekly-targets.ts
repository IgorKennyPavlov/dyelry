import { produce } from 'immer'
import { z } from 'zod'

import { Muscles, type TMuscle } from '@/shared/constants'

const count = z.int().nonnegative()
export const rangeSchema = z.tuple([count, count.positive()]).refine(([low, high]) => low <= high)
export type TRange = z.infer<typeof rangeSchema>
const targets = z.partialRecord(
  z.enum(Muscles),
  z.strictObject({
    sets: rangeSchema.optional(),
    volume: rangeSchema.optional(),
    tension: rangeSchema.optional(),
  }),
)
export type TTargets = z.infer<typeof targets>

export const preferencesSchema = z.strictObject({ version: z.literal(1), weeklyTargets: targets })

export const editTarget = (original: TTargets, muscle: TMuscle, metric: keyof NonNullable<TTargets[TMuscle]>, value?: TRange) =>
  produce(original, (draft) => {
    if (value) {
      draft[muscle] ??= {}
      draft[muscle][metric] = value
      return
    }

    const measures = draft[muscle]
    if (!measures) return

    delete measures[metric]
    if (!Object.keys(measures).length) delete draft[muscle]
  })
