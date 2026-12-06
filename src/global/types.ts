import type { Feels, Muscles, Sides } from './constants'

export interface ISessionProps {
  id: string
  title?: string
  exercises?: IExerciseProps[]
  comment?: string
}

export interface IExerciseProps {
  id: string
  title: string
  sets?: ISetProps[]
  comment?: string
}

export interface ISetProps {
  id: string
  start?: Date
  end?: Date
  weight?: number
  reps?: number
  feels?: Feels
  comment?: string
  side?: Sides
}

export interface IExerciseDataProps {
  loadingDistribution: Record<Muscles, number>
  unilateral?: boolean
  bodyWeightRate?: number
}
