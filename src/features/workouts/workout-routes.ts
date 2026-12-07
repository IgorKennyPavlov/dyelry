import type { UnknownOutputParams } from 'expo-router'

export const WORKOUT_DETAIL_ROUTE = '[sessionID]/index'
export const EXERCISE_DETAIL_ROUTE = '[sessionID]/exercise/[exerciseID]/index'

// Keep the IDs separate for dismissTo even when an imported ID contains a slash.
export const getWorkoutDetailID = (name: string, params: UnknownOutputParams) =>
  JSON.stringify(name === EXERCISE_DETAIL_ROUTE ? [params.sessionID, params.exerciseID] : [params.sessionID])
