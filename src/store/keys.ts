export const USERS = 'users'
export const SESSIONS = 'sessions'
export const TEMPLATES = 'templates'
export const EXERCISE_DATA = 'exerciseData'

export const WORKOUT_STORES = [SESSIONS, TEMPLATES, EXERCISE_DATA] as const

export type TWorkoutStore = (typeof WORKOUT_STORES)[number]

export const getWorkoutStoreKey = (collection: TWorkoutStore, username?: string) =>
  username ? `${collection}-${username.replaceAll(' ', '_')}` : collection
