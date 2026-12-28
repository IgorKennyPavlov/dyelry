import { z } from 'zod'

import { Feels, Muscles, Sides, TrackingModes } from './constants'

export const sessionFormSchema = z.object({
  title: z.string(),
  comment: z.string(),
})

export const exerciseFormSchema = z.object({
  title: z.string().refine((title) => title.trim().length > 0),
  comment: z.string(),
})

const setMetric = z
  .string()
  .trim()
  .regex(/^-?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/)
  .transform((value) => Number(value.replace(',', '.')))
  .pipe(z.number())
  .nullable()

const setDetailsSchema = z.object({
  weight: setMetric,
  feels: z.enum(Feels).optional(),
  comment: z.string(),
  side: z.enum(Sides).optional(),
})

export const templateSideSchema = z.enum(Sides).optional()
export const setFormSchema = setDetailsSchema.extend({ reps: setMetric })
export const timedSetFormSchema = setDetailsSchema.extend({ reps: z.undefined().optional() })

export const tensionPercentageSchema = z.number().min(0).max(100)

export const exerciseDataFormSchema = z.object({
  trackingMode: z.enum(TrackingModes),
  tensionPercentage: z
    .string()
    .trim()
    .min(1)
    .transform((value) => Number(value.replace(',', '.')))
    .pipe(tensionPercentageSchema),
  unilateral: z.boolean().optional(),
  bodyWeightRate: z.string().refine((value) => Number.isFinite(Number(value))),
  loadingDistribution: z
    .array(
      z.object({
        key: z.enum(Muscles),
        value: z.string(),
      }),
    )
    .refine((items) => items.every((item) => Number.isFinite(Number(item.value)) && Number(item.value) <= 100), '100PercentOverflow')
    .refine((items) => {
      const keys = items.map((item) => item.key)
      return new Set(keys).size === keys.length
    }, 'removeDuplicates'),
})

export const userFormSchema = z.object({
  newUser: z.string().min(1),
})

export const bodyWeightRateSchema = setMetric.pipe(z.number().positive().max(100))
export const bodyMetricSchema = setMetric.pipe(z.number().positive())
