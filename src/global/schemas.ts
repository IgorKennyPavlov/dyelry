import { z } from 'zod'

import { Feels, Muscles, Sides } from './constants'

export const sessionFormSchema = z.object({
  title: z.string(),
  comment: z.string(),
})

export const exerciseFormSchema = z.object({
  title: z.string().min(1),
  comment: z.string(),
})

const setMetric = z.string().trim().min(1).transform(Number).pipe(z.number()).nullable()

export const setFormSchema = z.object({
  weight: setMetric,
  reps: setMetric,
  feels: z.enum(Feels).optional(),
  comment: z.string(),
  side: z.enum(Sides).optional(),
})

export const exerciseDataFormSchema = z.object({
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
