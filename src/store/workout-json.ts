import { z } from 'zod'

import { EXERCISE_DATA, SESSIONS, TEMPLATES } from './keys'
import type { TWorkoutStore } from './keys'

import { attempt } from '@/shared/attempt'
import { bodyLoadSchema } from '@/shared/body-load'
import { Feels, Muscles, Sides, TrackingModes, getDefaultTensionPercentage } from '@/shared/constants'
import { tensionPercentageSchema } from '@/shared/schemas'

export const WORKOUT_VERSION = 3

// TODO: Recheck v0-v2 when the personal restore is verified and before bumping WORKOUT_VERSION.
// Retain these readers until older exports have been converted or their import support is explicitly retired.
// Legacy values are fixed independently of the order used in the pickers.
const legacyFeels = new Map<unknown, string>([
  [1, Feels.LikeNothing],
  [2, Feels.Easy],
  [3, Feels.Ok],
  [4, Feels.Hard],
  [5, Feels.Failed],
])
const legacySides = new Map<unknown, string>([
  [0, Sides.Left],
  [1, Sides.Right],
])
const legacyMuscles = new Map([
  ['0', Muscles.Pecs],
  ['1', Muscles.FrontDelts],
  ['2', Muscles.SideDelts],
  ['3', Muscles.RearDelts],
  ['4', Muscles.Bis],
  ['5', Muscles.Tris],
  ['6', Muscles.Forearms],
  ['7', Muscles.Abs],
  ['8', Muscles.Obliques],
  ['9', Muscles.UpperTraps],
  ['10', Muscles.LowerTraps],
  ['11', Muscles.Lats],
  ['12', Muscles.Erectors],
  ['13', Muscles.Quads],
  ['14', Muscles.Hams],
  ['15', Muscles.Glutes],
  ['16', Muscles.Abductors],
  ['17', Muscles.Adductors],
  ['18', Muscles.Calves],
])

const record = z.custom<Record<string, unknown>>(
  (value) => value !== null && typeof value === 'object' && !Array.isArray(value),
  'Expected an object',
)
const workoutVersion = z.literal([0, 1, 2, WORKOUT_VERSION])
export const workoutEnvelopeSchema = z.object({ state: record, version: workoutVersion })

const dateString = z.string().refine((value) => Number.isFinite(Date.parse(value)), 'Invalid date')
const datePayload = z.union([dateString, z.object({ revivingType: z.literal('data'), value: dateString.optional() })]).optional()

// The legacy writer serialized nonfinite metric values as null.
const storedMetric = z.number().nullable()

const setSchema = z.object({
  id: z.string(),
  start: datePayload,
  end: datePayload,
  planned: z.boolean().optional(),
  bodyLoad: bodyLoadSchema.optional(),
  weight: storedMetric.optional(),
  reps: storedMetric.optional(),
  feels: z.unknown().optional(),
  side: z.unknown().optional(),
  comment: z.string().optional(),
})
const exerciseSchema = z.object({
  id: z.string(),
  title: z.string(),
  sets: z.array(setSchema).optional(),
  comment: z.string().optional(),
})
const sessionsSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string().optional(),
    exercises: z.array(exerciseSchema).optional(),
    comment: z.string().optional(),
  }),
)
const exerciseDataSchema = z.object({
  trackingMode: z.enum(TrackingModes).optional(),
  tensionPercentage: tensionPercentageSchema,
  loadingDistribution: record,
  unilateral: z.boolean().optional(),
  bodyWeightRate: storedMetric.optional(),
})

export interface IWorkoutEnvelope {
  state: Record<string, unknown>
  version: typeof WORKOUT_VERSION
  [field: string]: unknown
}

export const emptyWorkoutEnvelope = (collection: TWorkoutStore): IWorkoutEnvelope => ({
  state: { [collection]: collection === EXERCISE_DATA ? {} : [] },
  version: WORKOUT_VERSION,
})

const migrateSetValue = (
  set: Record<string, unknown>,
  field: 'feels' | 'side',
  version: number,
  entries: Map<unknown, string>,
  values: readonly string[],
) => {
  if (!Object.hasOwn(set, field)) return
  const value = set[field]
  if (version !== 0 && typeof value === 'string' && values.includes(value)) return
  const migrated = version === 0 ? entries.get(value) : undefined
  if (migrated === undefined) throw new Error(`Unknown ${field} value ${JSON.stringify(value)} in set ${JSON.stringify(set.id)}`)
  set[field] = migrated
}

const feelValues = Object.values(Feels)
const sideValues = Object.values(Sides)
const muscleValues = new Set<string>(Object.values(Muscles))

interface IStoredExerciseSets {
  sets?: Record<string, unknown>[]
}

interface IStoredSessionExercises {
  exercises?: IStoredExerciseSets[]
}

const visitWorkoutSets = (collection: unknown, visit: (set: Record<string, unknown>) => void) => {
  const sessions = collection as IStoredSessionExercises[]
  sessions.forEach((session) => {
    session.exercises?.forEach((exercise) => {
      exercise.sets?.forEach(visit)
    })
  })
}

const validateWorkoutCollection = (collection: TWorkoutStore, value: unknown, version: number) => {
  if (collection === EXERCISE_DATA) {
    const exercises = record.parse(value)
    Object.entries(exercises).forEach(([title, entry]) => {
      const exercise = record.parse(entry)
      if (version < 2) {
        if (!Object.hasOwn(exercise, 'trackingMode')) exercise.trackingMode = TrackingModes.Reps
        if (!Object.hasOwn(exercise, 'tensionPercentage')) {
          const mode = exercise.trackingMode === TrackingModes.Time ? TrackingModes.Time : TrackingModes.Reps
          exercise.tensionPercentage = getDefaultTensionPercentage(mode)
        }
      }
      const result = exerciseDataSchema.safeParse(exercise)
      if (!result.success) throw new Error(`Invalid exercise data for ${JSON.stringify(title)}: ${result.error.message}`)
      const distribution = Object.entries(result.data.loadingDistribution).map(([key, percentage]) => {
        const muscle = version === 0 ? legacyMuscles.get(key) : muscleValues.has(key) ? key : undefined
        if (muscle === undefined) throw new Error(`Unknown loadingDistribution key ${JSON.stringify(key)} for ${JSON.stringify(title)}`)
        if (!storedMetric.safeParse(percentage).success) {
          throw new Error(`Invalid loadingDistribution percentage for ${JSON.stringify(title)}, key ${JSON.stringify(key)}`)
        }
        return [muscle, percentage] as const
      })
      if (version === 0) exercise.loadingDistribution = Object.fromEntries(distribution)
    })
  } else {
    sessionsSchema.parse(value)
    visitWorkoutSets(value, (set) => {
      if (Object.hasOwn(set, 'bodyLoad') && (collection !== SESSIONS || version < 3 || set.planned || Object.hasOwn(set, 'weight'))) {
        throw new Error('Unexpected or conflicting bodyweight measurement')
      }
      migrateSetValue(set, 'feels', version, legacyFeels, feelValues)
      migrateSetValue(set, 'side', version, legacySides, sideValues)
      if (collection === TEMPLATES) {
        Object.keys(set)
          .filter((field) => field !== 'id' && field !== 'side')
          .forEach((field) => {
            if (version >= 3) throw Error('Templates contain only set positions and sides')
            delete set[field]
          })
      }
    })
  }
}

export const decodeWorkout = (text: string, collection: TWorkoutStore, context: string, allowLocalPlaceholder = false) => {
  const decoded = attempt(() => {
    const raw: unknown = JSON.parse(text)
    if (raw && typeof raw === 'object' && 'version' in raw && !workoutVersion.safeParse(raw.version).success) {
      throw new Error(`Unsupported version ${JSON.stringify(raw.version)}`)
    }
    const { version, state } = workoutEnvelopeSchema.parse(raw)
    const fields = raw as Record<string, unknown>
    if (!Object.hasOwn(state, collection)) {
      if (allowLocalPlaceholder && version === 0 && Object.keys(state).length === 0) {
        return { envelope: { ...fields, ...emptyWorkoutEnvelope(collection) }, migrated: true }
      }
      throw new Error(`Missing collection "${collection}"`)
    }
    validateWorkoutCollection(collection, state[collection], version)
    const envelope: IWorkoutEnvelope = { ...fields, state, version: WORKOUT_VERSION }
    return { envelope, migrated: version !== WORKOUT_VERSION }
  })
  if (decoded.ok) return decoded.value

  const { error } = decoded
  const detail = error instanceof Error ? error.message : String(error)
  throw new Error(`${context}: ${detail}`)
}

export const reviveWorkoutCollection = (collection: TWorkoutStore, envelope: IWorkoutEnvelope): unknown => {
  const value = envelope.state[collection]
  if (collection !== SESSIONS) return value
  const sessions: unknown = JSON.parse(JSON.stringify(value))
  const dateFields = ['start', 'end'] as const
  visitWorkoutSets(sessions, (set) => {
    dateFields.forEach((field) => {
      const date = set[field]
      if (typeof date === 'string') {
        set[field] = new Date(date)
      } else if (date && typeof date === 'object') {
        if ('value' in date) set[field] = new Date(date.value as string)
        else delete set[field]
      }
    })
  })
  return sessions
}

export const encodeWorkoutCollection = (collection: TWorkoutStore, envelope: IWorkoutEnvelope, value: unknown) => {
  // Date.toJSON runs before the replacer, so check the original property for Date values.
  const replacer = function (this: Record<string, unknown>, key: string, item: unknown) {
    if (collection === SESSIONS && (key === 'start' || key === 'end') && this[key] instanceof Date) {
      return { revivingType: 'data', value: item }
    }
    return item
  }

  const state = { ...envelope.state, [collection]: JSON.parse(JSON.stringify(value, replacer)) }
  const updated = { ...envelope, state }
  validateWorkoutCollection(collection, state[collection], WORKOUT_VERSION)
  return updated
}
