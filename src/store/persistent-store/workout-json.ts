import { z } from 'zod'

import { Feels, Muscles, Sides } from '../../global/constants'
import { EXERCISE_DATA, SESSIONS } from '../keys'
import type { TWorkoutStore } from '../keys'

export const WORKOUT_VERSION = 1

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
const envelopeSchema = z.object({ state: record, version: z.union([z.literal(0), z.literal(WORKOUT_VERSION)]) })

const dateString = z.string().refine((value) => Number.isFinite(Date.parse(value)), 'Invalid date')
const datePayload = z.union([dateString, z.object({ revivingType: z.literal('data'), value: dateString.optional() })]).optional()

// The legacy writer serialized nonfinite metric values as null.
const storedMetric = z.number().nullable()

const setSchema = z.object({
  id: z.string(),
  start: datePayload,
  end: datePayload,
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

const parseUniqueJson = (text: string): unknown => {
  // JSON.parse would silently keep only the last occurrence, including escaped spellings of a key.
  const scopes: (Set<string> | null)[] = []
  for (const match of text.matchAll(/("(?:[^"\\]|\\[\s\S])*")(\s*:)?|[{}[\]]/g)) {
    const [token, string, colon] = match
    switch (token) {
      case '{':
        scopes.push(new Set())
        break
      case '[':
        scopes.push(null)
        break
      case '}':
      case ']':
        scopes.pop()
        break
      default: {
        const scope = scopes.at(-1)
        if (!scope || !colon) break
        const key = JSON.parse(string) as string
        if (scope.has(key)) throw new Error(`Conflicting JSON key ${JSON.stringify(key)}`)
        scope.add(key)
      }
    }
  }
  return JSON.parse(text)
}

const migrateSetValue = (
  set: Record<string, unknown>,
  field: 'feels' | 'side',
  version: number,
  entries: Map<unknown, string>,
  values: readonly string[],
) => {
  if (!Object.hasOwn(set, field)) return
  const value = set[field]
  if (version === WORKOUT_VERSION && typeof value === 'string' && values.includes(value)) return
  const migrated = version === 0 ? entries.get(value) : undefined
  if (migrated === undefined) throw new Error(`Unknown ${field} value ${JSON.stringify(value)} in set ${JSON.stringify(set.id)}`)
  set[field] = migrated
}

const feelValues = Object.values(Feels)
const sideValues = Object.values(Sides)
const muscleValues = new Set<string>(Object.values(Muscles))

function* workoutSets(collection: unknown) {
  const sessions = collection as { exercises?: { sets?: Record<string, unknown>[] }[] }[]
  for (const session of sessions) {
    for (const exercise of session.exercises ?? []) {
      yield* exercise.sets ?? []
    }
  }
}

const validateWorkoutCollection = (collection: TWorkoutStore, value: unknown, version: number) => {
  if (collection === EXERCISE_DATA) {
    const exercises = record.parse(value)
    for (const [title, entry] of Object.entries(exercises)) {
      const result = exerciseDataSchema.safeParse(entry)
      if (!result.success) throw new Error(`Invalid exercise data for ${JSON.stringify(title)}: ${result.error.message}`)
      const distribution = Object.entries(result.data.loadingDistribution).map(([key, percentage]) => {
        const muscle = version === 0 ? legacyMuscles.get(key) : muscleValues.has(key) ? key : undefined
        if (muscle === undefined) throw new Error(`Unknown loadingDistribution key ${JSON.stringify(key)} for ${JSON.stringify(title)}`)
        if (!storedMetric.safeParse(percentage).success) {
          throw new Error(`Invalid loadingDistribution percentage for ${JSON.stringify(title)}, key ${JSON.stringify(key)}`)
        }
        return [muscle, percentage] as const
      })
      if (version === 0) (entry as Record<string, unknown>).loadingDistribution = Object.fromEntries(distribution)
    }
  } else {
    sessionsSchema.parse(value)
    for (const set of workoutSets(value)) {
      migrateSetValue(set, 'feels', version, legacyFeels, feelValues)
      migrateSetValue(set, 'side', version, legacySides, sideValues)
    }
  }
}

export const decodeWorkout = (text: string, collection: TWorkoutStore, context: string, allowLocalPlaceholder = false) => {
  try {
    const raw = parseUniqueJson(text)
    if (raw && typeof raw === 'object' && 'version' in raw && raw.version !== 0 && raw.version !== WORKOUT_VERSION) {
      throw new Error(`Unsupported version ${JSON.stringify(raw.version)}`)
    }
    const { version, state } = envelopeSchema.parse(raw)
    const fields = raw as Record<string, unknown>
    if (!Object.hasOwn(state, collection)) {
      if (allowLocalPlaceholder && version === 0 && Object.keys(state).length === 0) {
        return { envelope: { ...fields, ...emptyWorkoutEnvelope(collection) }, migrated: true }
      }
      throw new Error(`Missing collection "${collection}"`)
    }
    validateWorkoutCollection(collection, state[collection], version)
    const envelope: IWorkoutEnvelope = { ...fields, state, version: WORKOUT_VERSION }
    return { envelope, migrated: version === 0 }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new Error(`${context}: ${detail}`)
  }
}

export const reviveWorkoutCollection = (collection: TWorkoutStore, envelope: IWorkoutEnvelope): unknown => {
  const value = envelope.state[collection]
  if (collection !== SESSIONS) return value
  const sessions: unknown = JSON.parse(JSON.stringify(value))
  for (const set of workoutSets(sessions)) {
    for (const field of ['start', 'end'] as const) {
      const date = set[field]
      if (typeof date === 'string') {
        set[field] = new Date(date)
      } else if (date && typeof date === 'object') {
        if ('value' in date) set[field] = new Date(date.value as string)
        else delete set[field]
      }
    }
  }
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
