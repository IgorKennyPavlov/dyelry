import { produce } from 'immer'

import { effectiveLoad } from './body-load'
import { TrackingModes } from './constants'
import { getSessionInterval } from './helpers'
import { configuration, type TMovements, type TSavedMovement } from './movements'
import type { IExerciseDataProps, IExerciseProps, ISessionProps, ISetProps } from './types'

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

interface IMovementEdit {
  source: string
  destination: string
  definitions: TMovements
  after?: IExerciseDataProps
}

type TWorkoutLocation = Pick<IAffectedSet, 'collection' | 'sessionID' | 'session' | 'date'>

export const movementImpact = (records: IMovementRecords, change: IMovementChange) => {
  const { source, destination = source, result } = change
  const before = configuration(records.exerciseData, source)
  const after = result && !('nameOnly' in result) ? result : undefined
  const edit = { source, destination, definitions: records.exerciseData, after }

  const sessions = reviewCollection(records.sessions, 'sessions', edit)
  const templates = reviewCollection(records.templates, 'templates', edit)
  const recorded = sessions.sets.filter(({ original }) => !original.planned)
  const affected = [...sessions.sets, ...templates.sets].filter(({ effects }) => effects.length)

  return {
    change,
    sessions: sessions.workouts,
    templates: templates.workouts,
    exerciseData: updateDefinition(edit, result),
    removedSettings: !!before && !after,
    removedMuscles: hasMuscles(before) && !hasMuscles(after),

    counts: { sessions: sessions.count, templates: templates.count },
    occurrences: sessions.occurrences + templates.occurrences,
    recorded: recorded.length,
    running: recorded.find(({ original }) => original.start && !original.end),

    affected,
    destructive: affected.some(losesMeasurements),
    unavailable: affected.some(({ effects, weight }) => effects.includes('convert') && weight === undefined),
  }
}

export type TMovementImpact = ReturnType<typeof movementImpact>

const hasMuscles = (settings?: IExerciseDataProps) => Object.keys(settings?.loadingDistribution ?? {}).length > 0

const updateDefinition = ({ definitions, source, destination }: IMovementEdit, result?: TSavedMovement) => {
  // Titles can be arbitrary keys, including "__proto__".
  const next = new Map(Object.entries(definitions))
  next.delete(source)
  if (result) next.set(destination, result)
  else next.delete(destination)
  return Object.fromEntries(next)
}

const reviewCollection = (workouts: ISessionProps[], collection: IAffectedSet['collection'], edit: IMovementEdit) => {
  const reviews = workouts.map((workout) => reviewWorkout(workout, collection, edit))
  const matched = reviews.filter(({ occurrences }) => occurrences > 0)
  const changes = reviews.flatMap((review, index) => (review.changes.length ? [{ index, exercises: review.changes }] : []))

  return {
    workouts: applyCollectionChanges(workouts, changes, edit.destination),
    count: matched.length,
    occurrences: matched.reduce((total, review) => total + review.occurrences, 0),
    sets: reviews.flatMap(({ sets }) => sets),
  }
}

const reviewWorkout = (workout: ISessionProps, collection: IAffectedSet['collection'], edit: IMovementEdit) => {
  const exercises = workout.exercises ?? []
  const matches = ({ title }: IExerciseProps) => title === edit.source || title === edit.destination
  if (!exercises.some(matches)) return { changes: [], occurrences: 0, sets: [] }

  const location = { collection, sessionID: workout.id, session: workout.title, date: getSessionInterval(workout)[0] }
  const reviews = exercises.flatMap((exercise, index) => {
    if (!matches(exercise)) return []
    return [{ index, title: exercise.title, sets: reviewSets(exercise, location, edit) }]
  })

  return {
    changes: reviews.filter(({ title, sets }) => title !== edit.destination || sets.some(losesMeasurements)),
    occurrences: reviews.filter(({ title }) => title === edit.source).length,
    sets: reviews.flatMap(({ sets }) => sets),
  }
}

const reviewSets = (exercise: IExerciseProps, location: TWorkoutLocation, edit: IMovementEdit) => {
  const before = configuration(edit.definitions, exercise.title)
  return (exercise.sets ?? []).map((set, index): IAffectedSet => ({
    ...location,
    exerciseID: exercise.id,
    title: exercise.title,
    setID: set.id,
    number: index + 1,
    original: set,
    rate: before?.bodyWeightRate,
    ...reviewMeasurements(set, before, edit.after, location.collection === 'sessions' && !set.planned),
  }))
}

const reviewMeasurements = (set: ISetProps, before: IExerciseDataProps | undefined, after: IExerciseDataProps | undefined, recorded: boolean) => {
  const wasTimed = before?.trackingMode === TrackingModes.Time
  const timed = after?.trackingMode === TrackingModes.Time
  const effects: TConsequence[] = []

  if (!wasTimed && timed && typeof set.reps === 'number') effects.push('removeReps')
  if (wasTimed && !timed && recorded && typeof set.reps !== 'number') effects.push('missingReps')

  if (before?.unilateral && !after?.unilateral && set.side !== undefined) effects.push('removeSide')
  if (!before?.unilateral && after?.unilateral && !set.side) effects.push('missingSide')

  const rate = before?.bodyWeightRate
  if (!set.bodyLoad || typeof rate !== 'number' || typeof after?.bodyWeightRate === 'number') return { effects }

  effects.push('convert')
  const weight = effectiveLoad(set.bodyLoad, rate)
  return weight === undefined ? { effects } : { effects, weight }
}

const losesMeasurements = ({ effects }: IAffectedSet) => effects.some(losing)

interface IWorkoutChange {
  index: number
  exercises: ReturnType<typeof reviewWorkout>['changes']
}

const applyCollectionChanges = (workouts: ISessionProps[], changes: IWorkoutChange[], destination: string) => {
  if (!changes.length) return workouts

  return produce(workouts, (draft) => {
    changes.forEach(({ index, exercises }) => applyWorkoutChanges(draft[index], exercises, destination))
  })
}

const applyWorkoutChanges = (workout: ISessionProps, changes: IWorkoutChange['exercises'], destination: string) => {
  changes.forEach(({ index, sets }) => {
    const exercise = workout.exercises![index]
    exercise.title = destination
    sets.filter(losesMeasurements).forEach((review) => applySetChanges(exercise, review))
  })
}

const applySetChanges = (exercise: IExerciseProps, { number, effects, weight }: IAffectedSet) => {
  const set = exercise.sets![number - 1]
  if (effects.includes('removeReps')) delete set.reps
  if (effects.includes('removeSide')) delete set.side
  if (weight !== undefined) {
    set.weight = weight
    delete set.bodyLoad
  }
}
