import { z } from 'zod'

import { Feels, Sides } from './constants'
import type { IExerciseDataProps } from './types'

const bounds = (value: z.ZodNumber) =>
  z.tuple([value.nullable(), value.nullable()]).refine(([lo, hi]) => (lo === null ? hi !== null : hi === null || lo <= hi))

const target = (value: z.ZodNumber) => z.union([value, bounds(value), z.literal('max')])

const kg = z.number().positive()

const body = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('only') }),
  z.strictObject({ kind: z.literal('weighted'), amount: target(kg) }),
  z.strictObject({ kind: z.literal('assisted'), amount: z.union([kg, bounds(kg), z.literal('min')]) }),
])

export const prescriptionSchema = z
  .strictObject({
    weight: target(z.number().nonnegative()).optional(),
    bodyLoad: body.optional(),
    reps: target(z.number().int().nonnegative()).optional(),
    duration: target(z.number().positive()).optional(),
    side: z.enum(Sides).optional(),
    effort: z.enum(Feels).optional(),
    restAfter: z.number().nonnegative().optional(),
    comment: z.string().optional(),
  })
  .superRefine(({ weight, bodyLoad, reps, duration }, ctx) => {
    if (weight !== undefined && bodyLoad) ctx.addIssue({ code: 'custom', path: ['weight'], message: 'Conflicting loads' })
    if (reps !== undefined && duration !== undefined) ctx.addIssue({ code: 'custom', path: ['duration'], message: 'Conflicting metrics' })
    const amount = bodyLoad && bodyLoad.kind !== 'only' ? bodyLoad.amount : weight
    if (typeof amount === 'string' && (reps ?? duration ?? 'max') === 'max')
      ctx.addIssue({ code: 'custom', path: [bodyLoad ? 'bodyLoad' : 'weight'], message: 'Specify reps or duration for a maximal load' })
  })

export type TPrescription = z.infer<typeof prescriptionSchema>
export type TTarget = TPrescription['weight'] | 'min'

export const compatible = (p: TPrescription, settings?: Partial<IExerciseDataProps>) =>
  (!p.side || settings?.unilateral === true) &&
  (p.duration === undefined || settings?.trackingMode === 'Time') &&
  (p.reps === undefined || settings?.trackingMode !== 'Time') &&
  (p.weight === undefined || !settings?.bodyWeightRate) &&
  (!p.bodyLoad || !!settings?.bodyWeightRate)

export const suggestedMetric = (target: TTarget, previous?: string) => {
  if (typeof target === 'number') return String(target)
  if (target === undefined) return previous
  if (!Array.isArray(target) || previous === undefined) return

  const [lo, hi] = target

  return (lo === null || Number(previous) >= lo) && (hi === null || Number(previous) <= hi) ? previous : undefined
}
