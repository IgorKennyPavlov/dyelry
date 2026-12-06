import { produce } from 'immer'

import { createWorkoutStore } from './create-workout-store'
import type { IExerciseDataProps } from '../../global/types'
import { EXERCISE_DATA } from '../keys'

interface IExerciseDataStore {
  [EXERCISE_DATA]: Record<string, IExerciseDataProps>
  addExerciseData: (title: string, data: IExerciseDataProps) => void
  editExerciseData: (title: string, editedExerciseData: Partial<IExerciseDataProps>) => void
  deleteExerciseData: (title: string) => void
  clearExerciseData: () => void
}

export const useExerciseDataStore = createWorkoutStore<IExerciseDataStore>()(EXERCISE_DATA, (set) => ({
  [EXERCISE_DATA]: {} as Record<string, IExerciseDataProps>,
  addExerciseData: (title: string, data: IExerciseDataProps) =>
    set(
      produce((state: IExerciseDataStore) => {
        state[EXERCISE_DATA][title] = data
      }),
    ),
  editExerciseData: (title: string, editedExerciseData: Partial<IExerciseDataProps>) =>
    set(
      produce((state: IExerciseDataStore) => {
        const sessions = state[EXERCISE_DATA]
        if (!sessions[title]) return
        Object.assign(sessions[title], editedExerciseData)
      }),
    ),
  deleteExerciseData: (title: string) =>
    set(
      produce((state: IExerciseDataStore) => {
        delete state[EXERCISE_DATA][title]
      }),
    ),
  clearExerciseData: () =>
    set(
      produce((state: IExerciseDataStore) => {
        state[EXERCISE_DATA] = {}
      }),
    ),
}))
