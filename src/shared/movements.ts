import { z } from 'zod'

import type { IExerciseDataProps, ISessionProps } from './types'

type TNameOnly = { nameOnly: true }
export type TSavedMovement = IExerciseDataProps | TNameOnly
export type TMovements = Record<string, TSavedMovement>

export const movementNameSchema = z.string().trim().min(1)

export const configuration = (data: TMovements, title: string): IExerciseDataProps | undefined => {
  const value = Object.hasOwn(data, title) ? data[title] : undefined
  return value && !('nameOnly' in value) ? value : undefined
}

export const movementNames = (workouts: ISessionProps[], data: TMovements) => {
  const titles = workouts.flatMap((s) => s.exercises?.map((e) => e.title) ?? [])
  return Array.from(new Set([...titles, ...Object.keys(data)]))
}

export interface IDefinition {
  title: string
  settings?: IExerciseDataProps
}

export type TComparison = [IDefinition, IDefinition]

export const compareSettings = (first?: IExerciseDataProps, second?: IExerciseDataProps) => {
  if (!first || !second) return first === second

  const a = first.loadingDistribution,
    b = second.loadingDistribution

  return (
    (first.trackingMode ?? 'Reps') === (second.trackingMode ?? 'Reps') &&
    !!first.unilateral === !!second.unilateral &&
    (first.bodyWeightRate ?? null) === (second.bodyWeightRate ?? null) &&
    first.tensionPercentage === second.tensionPercentage &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(([key, value]) => b[key as keyof typeof b] === value)
  )
}

export const renameResult = (data: TMovements, from: string, to: string, preferred = from): TSavedMovement | undefined => {
  const chosen = configuration(data, preferred) ?? configuration(data, to) ?? configuration(data, from)
  return chosen ?? (Object.hasOwn(data, from) || Object.hasOwn(data, to) ? { nameOnly: true } : undefined)
}
