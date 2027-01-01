import { z } from 'zod'

import { TrackingModes, type TTrackingMode } from './constants'
import type { ISetProps } from './types'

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

export const countsForMaxWeight = (reps: ISetProps['reps'], mode?: TTrackingMode) => mode === TrackingModes.Time || reps !== 0

export const reportWeight = (set: ISetProps, rate?: number | null) => {
  if (set.planned) return
  if (!set.bodyLoad) return set.weight ?? undefined
  const load = effectiveLoad(set.bodyLoad, rate)
  return load !== undefined && load >= 0 ? load : undefined
}

export const loadFormula = (load: TBodyLoad, rate: number, locale: string) => {
  const format = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 6 })
  const adjustment = load.kind === 'only' ? '' : ` ${load.kind === 'weighted' ? '+' : '-'} ${format(load.amount)}`
  return `${format(load.body)} × ${format(rate)}%${adjustment}`
}
