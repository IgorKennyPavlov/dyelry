import { z } from 'zod'

import { Muscles, type TMuscle } from '@/global/constants'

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

export const readTargets = (index: unknown, owner: string) => {
  if (index === undefined) return {}
  if (!isIndex(index)) return null
  const key = 'profile:' + owner
  const parsed = targets.safeParse(Object.hasOwn(index, key) ? index[key] : {})
  return parsed.success ? parsed.data : null
}

const isIndex = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export const updateTargets = (index: unknown, owner: string, value?: TTargets) => {
  if (index !== undefined && !isIndex(index)) throw new Error('Invalid target preferences')
  const next = { ...index }
  const key = 'profile:' + owner
  if (value && Object.keys(value).length) next[key] = targets.parse(value)
  else delete next[key]
  return Object.keys(next).length ? next : undefined
}

export const editTarget = (original: TTargets, muscle: TMuscle, metric: keyof NonNullable<TTargets[TMuscle]>, value?: TRange) => {
  const next = { ...original }
  const measures = { ...original[muscle] }
  if (value) measures[metric] = value
  else delete measures[metric]
  if (Object.keys(measures).length) next[muscle] = measures
  else delete next[muscle]
  return next
}
