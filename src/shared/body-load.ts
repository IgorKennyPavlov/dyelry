import { z } from 'zod'

import type { ISessionProps, ISetProps } from './types'

export const bodyLoadSchema = z.discriminatedUnion('kind', [
  z.strictObject({ body: z.number().positive(), kind: z.literal('only') }),
  z.strictObject({ body: z.number().positive(), kind: z.enum(['weighted', 'assisted']), amount: z.number().positive() }),
])
export type TBodyLoad = z.infer<typeof bodyLoadSchema>
export type TAdjustment = TBodyLoad['kind']

export const effectiveLoad = (load: TBodyLoad, rate?: number | null) => {
  if (rate === null || rate === undefined) return
  const adjustment = load.kind === 'only' ? 0 : load.kind === 'weighted' ? load.amount : -load.amount
  const result = (load.body * rate) / 100 + adjustment
  return Number.isFinite(result) ? result : undefined
}

// Legacy single weights historically used a multiplier in muscle reports only.
export const reportWeight = (set: ISetProps, rate?: number | null, muscle = false) => {
  if (set.planned) return
  if (!set.bodyLoad) return set.weight === null || set.weight === undefined ? undefined : muscle ? set.weight * ((rate ?? 100) / 100) : set.weight
  const load = effectiveLoad(set.bodyLoad, rate)
  return load !== undefined && load >= 0 ? load : undefined
}

export const convertBodyLoads = (sessions: ISessionProps[], title: string, rate: number) => {
  let count = 0
  let affected = 0
  let example: number | undefined
  const converted = sessions.map((session) => {
    const before = count
    const exercises = session.exercises?.map((exercise) => {
      if (exercise.title !== title) return exercise
      const sets = exercise.sets?.map((set) => {
        if (!set.bodyLoad) return set
        const { bodyLoad, ...rest } = set
        const weight = effectiveLoad(bodyLoad, rate)
        if (weight === undefined) throw Error('Invalid bodyweight conversion')
        count++
        example ??= weight
        return { ...rest, weight }
      })
      return { ...exercise, sets }
    })
    if (count === before) return session
    affected++
    return { ...session, exercises }
  })
  return { converted, count, affected, example }
}

export const loadFormula = (load: TBodyLoad, rate: number, locale: string) => {
  const format = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 6 })
  const adjustment = load.kind === 'only' ? '' : ` ${load.kind === 'weighted' ? '+' : '-'} ${format(load.amount)}`
  return `${format(load.body)} × ${format(rate)}%${adjustment}`
}
