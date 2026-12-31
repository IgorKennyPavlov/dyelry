import type { TBodyLoad } from './body-load'
import type { TFeel, TMuscle, TSide, TTrackingMode } from './constants'
import type { TPrescription } from './prescription'
import type { TSequence } from './sequences'

export interface ISessionProps {
  id: string
  title?: string
  sequences?: TSequence[]
  exercises?: IExerciseProps[]
  comment?: string
  guidance?: string
}

export interface IExerciseProps {
  id: string
  title: string
  sets?: ISetProps[]
  comment?: string
  guidance?: string
}

export interface ISetProps {
  prescription?: TPrescription
  id: string
  start?: Date
  end?: Date
  planned?: boolean
  bodyLoad?: TBodyLoad
  weight?: number | null
  reps?: number | null
  feels?: TFeel
  comment?: string
  side?: TSide
}

export interface IExerciseDataProps {
  trackingMode?: TTrackingMode
  tensionPercentage: number
  loadingDistribution: Partial<Record<TMuscle, number | null>>
  unilateral?: boolean
  bodyWeightRate?: number | null
}
