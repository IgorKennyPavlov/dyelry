import { createWorkoutStore } from './create-workout-store'
import type { TWorkoutMutationOutcome } from './create-workout-store'
import { EXERCISE_DATA } from './keys'

import type { TMuscle } from '@/shared/constants'
import type { TSavedMovement, TMovements } from '@/shared/movements'
import type { IExerciseDataProps } from '@/shared/types'

interface IExerciseDataStore {
  [EXERCISE_DATA]: TMovements
  addExerciseData: (title: string, data: TSavedMovement) => TWorkoutMutationOutcome
  editExerciseData: (title: string, editedExerciseData: Partial<IExerciseDataProps>) => TWorkoutMutationOutcome
  deleteExerciseData: (title: string) => TWorkoutMutationOutcome
  clearExerciseData: () => void
}

export const useExerciseDataStore = createWorkoutStore<IExerciseDataStore>()(EXERCISE_DATA, (mutate) => ({
  [EXERCISE_DATA]: {} as TMovements,
  addExerciseData: (title: string, data: TSavedMovement) =>
    mutate((state) => {
      state[EXERCISE_DATA] = { ...state[EXERCISE_DATA], [title]: data }
    }),
  editExerciseData: (title, editedExerciseData) =>
    mutate((state) => {
      const exercises = state[EXERCISE_DATA]
      if (!Object.hasOwn(exercises, title)) return false

      const data = exercises[title]
      if ('nameOnly' in data) return false
      const { loadingDistribution, ...changes } = editedExerciseData
      Object.assign(data, changes)
      if (!Object.hasOwn(editedExerciseData, 'loadingDistribution')) return

      const storedDistribution = data.loadingDistribution
      const unchanged =
        loadingDistribution &&
        Object.keys(loadingDistribution).length === Object.keys(storedDistribution).length &&
        Object.entries(loadingDistribution).every(
          ([key, value]) => Object.hasOwn(storedDistribution, key) && storedDistribution[key as TMuscle] === value,
        )
      if (!unchanged) Object.assign(data, { loadingDistribution })
    }),
  deleteExerciseData: (title: string) =>
    mutate((state) => {
      if (!Object.hasOwn(state[EXERCISE_DATA], title)) return false
      delete state[EXERCISE_DATA][title]
    }),
  clearExerciseData: () =>
    mutate((state) => {
      state[EXERCISE_DATA] = {}
    }),
}))
