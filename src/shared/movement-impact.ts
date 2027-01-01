import { effectiveLoad } from './body-load'
import { TrackingModes } from './constants'
import { getSessionInterval } from './helpers'
import { configuration, type TMovements, type TSavedMovement } from './movements'
import type { ISessionProps, ISetProps } from './types'

export interface IMovementChange {
  source: string
  destination?: string
  merge?: boolean
  result?: TSavedMovement
}

export interface IMovementRecords {
  sessions: ISessionProps[]
  templates: ISessionProps[]
  exerciseData: TMovements
}

export type TConsequence = 'removeReps' | 'removeSide' | 'convert' | 'missingReps' | 'missingSide'

export interface IAffectedSet {
  collection: 'sessions' | 'templates'
  sessionID: string
  session?: string
  exerciseID: string
  title: string
  setID: string
  number: number
  date?: Date
  original: ISetProps
  weight?: number
  rate?: number | null
  effects: TConsequence[]
}

export const losing = (effect: TConsequence) => effect === 'removeReps' || effect === 'removeSide' || effect === 'convert'

export const movementImpact = (records: IMovementRecords, change: IMovementChange) => {
  const { source, destination = source, result } = change
  const after = result && !('nameOnly' in result) ? result : undefined
  const names = new Set([source, destination])
  const affected: IAffectedSet[] = []
  let running: IAffectedSet | undefined
  let occurrences = 0
  const counts = { sessions: 0, templates: 0 }
  let recorded = 0
  let unavailable = false

  const transform = (collection: 'sessions' | 'templates') => {
    const workouts = records[collection]
    let changed = false

    const next = workouts.map((session) => {
      let edited = false
      const date = getSessionInterval(session)[0]
      let matched = false

      const exercises = session.exercises?.map((exercise) => {
        const { title } = exercise
        if (!names.has(title)) return exercise

        const before = configuration(records.exerciseData, title)
        const rate = before?.bodyWeightRate
        if (title === source) {
          matched = true
          occurrences++
        }

        let rewrite = title !== destination

        const sets = exercise.sets?.map((set, index) => {
          const effects: TConsequence[] = []
          const entry: IAffectedSet = {
            collection,
            sessionID: session.id,
            session: session.title,
            exerciseID: exercise.id,
            setID: set.id,
            title,
            number: index + 1,
            date,
            original: set,
            effects,
            rate,
          }

          const real = collection === 'sessions' && !set.planned
          if (real && set.start && !set.end) running ??= entry
          if (real) recorded++
          const updated = { ...set }
          if (before?.trackingMode !== TrackingModes.Time && after?.trackingMode === TrackingModes.Time && typeof set.reps === 'number') {
            effects.push('removeReps')
            delete updated.reps
          }

          if (real && after?.trackingMode !== TrackingModes.Time && before?.trackingMode === TrackingModes.Time && typeof set.reps !== 'number')
            effects.push('missingReps')
          if (before?.unilateral && !after?.unilateral && set.side !== undefined) {
            effects.push('removeSide')
            delete updated.side
          }

          if (after?.unilateral && !before?.unilateral && !set.side) effects.push('missingSide')
          if (set.bodyLoad && typeof rate === 'number' && typeof after?.bodyWeightRate !== 'number') {
            const weight = effectiveLoad(set.bodyLoad, rate)
            effects.push('convert')
            if (weight === undefined) unavailable = true
            else {
              entry.weight = weight
              updated.weight = weight
              delete updated.bodyLoad
            }
          }

          if (effects.length) affected.push(entry)
          if (!effects.some(losing)) return set

          rewrite = true

          return updated
        })
        if (!rewrite) return exercise

        edited = true

        return { ...exercise, title: destination, ...(sets && { sets }) }
      })
      if (matched) counts[collection]++
      if (!edited) return session

      changed = true

      return { ...session, exercises }
    })

    return changed ? next : workouts
  }

  const sessions = transform('sessions')
  const templates = transform('templates')
  const exerciseData = { ...records.exerciseData }
  delete exerciseData[source]
  if (result) Object.defineProperty(exerciseData, destination, { value: result, writable: true, enumerable: true, configurable: true })
  else delete exerciseData[destination]
  const destructive = affected.some((item) => item.effects.some(losing))
  const removedSettings = !!configuration(records.exerciseData, source) && !after

  const removedMuscles =
    !!Object.keys(configuration(records.exerciseData, source)?.loadingDistribution ?? {}).length &&
    !Object.keys(after?.loadingDistribution ?? {}).length

  return {
    removedSettings,
    removedMuscles,
    sessions,
    templates,
    exerciseData,
    occurrences,
    counts,
    recorded,
    affected,
    destructive,
    unavailable,
    running,
    change,
  }
}

export type TMovementImpact = ReturnType<typeof movementImpact>
