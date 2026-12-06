import type { TFeel, TMuscle, TSide } from './constants'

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
  weight?: number | null
  reps?: number | null
  feels?: TFeel
  comment?: string
  side?: TSide
}

export interface IExerciseDataProps {
  loadingDistribution: Partial<Record<TMuscle, number | null>>
  unilateral?: boolean
  bodyWeightRate?: number | null
}
