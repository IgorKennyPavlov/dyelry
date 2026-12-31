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
