import { countsForMaxWeight, effectiveLoad, type TBodyLoad } from './body-load'
import { TrackingModes, type TSide, type TMuscle } from './constants'
import { getCompletedSetSeconds, getSessionInterval } from './helpers'
import { configuration, type TMovements } from './movements'
import type { ISessionProps } from './types'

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
  sessions.flatMap(
    (session) =>
      session.exercises?.flatMap((exercise) => {
        const { title } = exercise
        if ((filter.exerciseID !== undefined && filter.exerciseID !== exercise.id) || (filter.title !== undefined && filter.title !== title))
          return []
        const settings = configuration(data, title)
        if (!settings) return []
        const rate = settings.bodyWeightRate
        if (typeof rate !== 'number' || (filter.muscle && !Object.hasOwn(settings.loadingDistribution, filter.muscle))) return []
        return (
          exercise.sets?.flatMap((set, index) => {
            if (
              !set.bodyLoad ||
              set.planned ||
              (filter.setID !== undefined && set.id !== filter.setID) ||
              (filter.side && set.side && set.side !== filter.side)
            )
              return []

            if (filter.metric === 'weight' && !countsForMaxWeight(set.reps, settings.trackingMode)) return []
            if (filter.metric === 'volume' && (settings.trackingMode === TrackingModes.Time || typeof set.reps !== 'number')) return []
            if (filter.metric === 'exposure' && getCompletedSetSeconds(set) === undefined) return []
            const kg = effectiveLoad(set.bodyLoad, rate)
            if (kg === undefined || kg >= 0) return []
            return [
              {
                sessionID: session.id,
                exerciseID: exercise.id,
                setID: set.id,
                session: session.title,
                date: getSessionInterval(session)[0],
                title,
                number: index + 1,
                side: set.side,
                load: set.bodyLoad,
                rate,
                kg,
              },
            ]
          }) ?? []
        )
      }) ?? [],
  )
