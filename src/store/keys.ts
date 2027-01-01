export const USERS = 'index'
export const SETTINGS = 'settings'
export const PREFERENCES = 'preferences'
export const SESSIONS = 'sessions'
export const TEMPLATES = 'templates'
export const EXERCISE_DATA = 'exerciseData'

export const PROGRAMS = 'programs'
export const WORKOUT_STORES = [SESSIONS, TEMPLATES, EXERCISE_DATA, PROGRAMS] as const
export const PROFILE_STORES = [...WORKOUT_STORES, PREFERENCES] as const
export type TWorkoutStore = (typeof WORKOUT_STORES)[number]
export type TProfileStore = (typeof PROFILE_STORES)[number]

export const filename = (collection: TProfileStore) => (collection === EXERCISE_DATA ? 'exercise-data' : collection)
export const getWorkoutStoreKey = (collection: TProfileStore, id: string) => `${id}/${filename(collection)}`
