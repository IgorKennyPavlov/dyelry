import { produce } from 'immer'
import { z } from 'zod'

import { PROGRAMS, EXERCISE_DATA, SESSIONS, TEMPLATES } from './keys'
import type { TWorkoutStore } from './keys'

import { attempt } from '@/shared/attempt'
import { bodyLoadSchema } from '@/shared/body-load'
import { Feels, Muscles, Sides, TrackingModes } from '@/shared/constants'
import { prescriptionSchema } from '@/shared/prescription'
import { programsSchema } from '@/shared/programs/program'
import { tensionPercentageSchema } from '@/shared/schemas'
import { sequenceSchema, validSequences } from '@/shared/sequences'

export const WORKOUT_VERSION = 3

const record = z.custom<Record<string, unknown>>(
  (value) => value !== null && typeof value === 'object' && !Array.isArray(value),
  'Expected an object',
)
const workoutEnvelopeSchema = z.looseObject({ state: record, version: z.literal(WORKOUT_VERSION) })

const dateString = z.string().refine((value) => Number.isFinite(Date.parse(value)), 'Invalid date')
const datePayload = z.union([dateString, z.object({ revivingType: z.literal('data'), value: dateString.optional() })]).optional()

const storedMetric = z.number().nullable()

const setSchema = z.object({
  id: z.string(),
  start: datePayload,
  end: datePayload,
  prescription: prescriptionSchema.optional(),
  planned: z.boolean().optional(),
  bodyLoad: bodyLoadSchema.optional(),
  weight: storedMetric.optional(),
  reps: storedMetric.optional(),
  feels: z.enum(Feels).optional(),
  side: z.enum(Sides).optional(),
  comment: z.string().optional(),
})
const exerciseSchema = z.object({
  id: z.string(),
  title: z.string(),
  guidance: z.string().optional(),
  sets: z.array(setSchema).optional(),
  comment: z.string().optional(),
})
const sessionsSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string().optional(),
    guidance: z.string().optional(),
    sequences: z.array(sequenceSchema).optional(),
    exercises: z.array(exerciseSchema).optional(),
    comment: z.string().optional(),
  }),
)

const savedName = z.strictObject({ nameOnly: z.literal(true) })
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

const validateWorkoutCollection = (collection: TWorkoutStore, value: unknown) => {
  if (collection === PROGRAMS) {
    programsSchema.parse(value)
    return
  }
  if (collection === EXERCISE_DATA) {
    Object.entries(record.parse(value)).forEach(([title, entry]) => validateDefinition(title, entry))
    return
  }

  if (!sessionsSchema.parse(value).every(validSequences)) throw new Error('Invalid sequence order, groups or membership')
  visitWorkoutSets(value, (set) => {
    if (Object.hasOwn(set, 'bodyLoad') && (collection !== SESSIONS || set.planned || Object.hasOwn(set, 'weight'))) {
      throw new Error('Unexpected or conflicting bodyweight measurement')
    }

    if (collection === TEMPLATES && Object.keys(set).some((field) => field !== 'id' && field !== 'side' && field !== 'prescription')) {
      throw new Error('Templates contain only set positions and sides with optional prescriptions')
    }
  })
}

const validateDefinition = (title: string, entry: unknown) => {
  if (entry && typeof entry === 'object' && Object.hasOwn(entry, 'nameOnly')) {
    savedName.parse(entry)
    return
  }

  const result = exerciseDataSchema.safeParse(entry)
  if (!result.success) throw new Error(`Invalid exercise data for ${JSON.stringify(title)}: ${result.error.message}`)

  Object.entries(result.data.loadingDistribution).forEach(([key, percentage]) => {
    if (!muscleValues.has(key)) throw new Error(`Unknown loadingDistribution key ${JSON.stringify(key)} for ${JSON.stringify(title)}`)
    if (!storedMetric.safeParse(percentage).success) {
      throw new Error(`Invalid loadingDistribution percentage for ${JSON.stringify(title)}, key ${JSON.stringify(key)}`)
    }
  })
}

export const decodeWorkout = (text: string, collection: TWorkoutStore, context: string): IWorkoutEnvelope => {
  const decoded = attempt(() => {
    const envelope = workoutEnvelopeSchema.parse(JSON.parse(text))
    if (!Object.hasOwn(envelope.state, collection)) throw new Error(`Missing collection "${collection}"`)
    validateWorkoutCollection(collection, envelope.state[collection])
    return envelope
  })
  if (decoded.ok) return decoded.value
  const { error } = decoded
  throw new Error(`${context}: ${error instanceof Error ? error.message : String(error)}`)
}

export const reviveWorkoutCollection = (collection: TWorkoutStore, envelope: IWorkoutEnvelope): unknown => {
  const value = envelope.state[collection]
  if (collection !== SESSIONS) return value
  const sessions: unknown = JSON.parse(JSON.stringify(value))
  visitWorkoutSets(sessions, (set) => {
    reviveDate(set, 'start')
    reviveDate(set, 'end')
  })

  return sessions
}

const reviveDate = (set: Record<string, unknown>, field: 'start' | 'end') => {
  const date = set[field]
  if (typeof date === 'string') set[field] = new Date(date)
  else if (date && typeof date === 'object') {
    if ('value' in date) set[field] = new Date(date.value as string)
    else delete set[field]
  }
}

export const encodeWorkoutCollection = (collection: TWorkoutStore, envelope: IWorkoutEnvelope, value: unknown) => {
  // Date.toJSON runs before the replacer, so check the original property for Date values.
  const replacer = function (this: Record<string, unknown>, key: string, item: unknown) {
    if (collection === SESSIONS && (key === 'start' || key === 'end') && this[key] instanceof Date) {
      return { revivingType: 'data', value: item }
    }
    return item
  }

  const stored = JSON.parse(JSON.stringify(value, replacer))
  validateWorkoutCollection(collection, stored)
  return produce(envelope, (draft) => {
    draft.state[collection] = stored
  })
}
