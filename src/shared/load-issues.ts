import { countsForMaxWeight, effectiveLoad, type TBodyLoad } from './body-load'
import { TrackingModes, type TSide, type TMuscle } from './constants'
import { getCompletedSetSeconds, getSessionInterval } from './helpers'
import { configuration, type TMovements } from './movements'
import type { IExerciseDataProps, IExerciseProps, ISessionProps, ISetProps } from './types'

export interface ILoadIssue {
  sessionID: string
  exerciseID: string
  setID: string
  session?: string
  date?: Date
  title: string
  number: number
  side?: TSide
  load: TBodyLoad
  rate: number
  kg: number
}

interface IFilter {
  title?: string
  muscle?: TMuscle
  exerciseID?: string
  setID?: string
  side?: TSide
  metric?: 'weight' | 'volume' | 'exposure'
}

export const loadIssues = (sessions: ISessionProps[], data: TMovements, filter: IFilter = {}): ILoadIssue[] =>
  sessions.flatMap((session) => issuesForSession(session, data, filter))

const issuesForSession = (session: ISessionProps, data: TMovements, filter: IFilter) =>
  (session.exercises ?? []).flatMap((exercise) => issuesForExercise(session, exercise, data, filter))

const issuesForExercise = (session: ISessionProps, exercise: IExerciseProps, data: TMovements, filter: IFilter): ILoadIssue[] => {
  if (filter.exerciseID !== undefined && filter.exerciseID !== exercise.id) return []
  if (filter.title !== undefined && filter.title !== exercise.title) return []

  const settings = configuration(data, exercise.title)
  const rate = settings?.bodyWeightRate
  if (!settings || typeof rate !== 'number') return []
  if (filter.muscle && !Object.hasOwn(settings.loadingDistribution, filter.muscle)) return []

  return (exercise.sets ?? []).flatMap((set, index) => {
    if (!set.bodyLoad || !includedInReport(set, settings, filter)) return []

    const kg = effectiveLoad(set.bodyLoad, rate)
    if (kg === undefined || kg >= 0) return []

    return [
      {
        sessionID: session.id,
        exerciseID: exercise.id,
        setID: set.id,
        session: session.title,
        date: getSessionInterval(session)[0],
        title: exercise.title,
        number: index + 1,
        side: set.side,
        load: set.bodyLoad,
        rate,
        kg,
      },
    ]
  })
}

const includedInReport = (set: ISetProps, settings: IExerciseDataProps, filter: IFilter) => {
  if (set.planned || (filter.setID !== undefined && set.id !== filter.setID)) return false
  if (filter.side && set.side && set.side !== filter.side) return false

  if (filter.metric === 'weight') return countsForMaxWeight(set.reps, settings.trackingMode)
  if (filter.metric === 'volume') return settings.trackingMode !== TrackingModes.Time && typeof set.reps === 'number'
  if (filter.metric === 'exposure') return getCompletedSetSeconds(set) !== undefined

  return true
}
