import { produce } from 'immer'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { StateStorage } from 'zustand/middleware/persist'

import { fileSystemStorage } from './file-system'
import type { IExerciseDataProps } from '../../global/types'
import { EXERCISE_DATA } from '../keys'

interface IExerciseDataStore {
  [EXERCISE_DATA]: Record<string, IExerciseDataProps>
  addExerciseData: (title: string, data: IExerciseDataProps) => void
  editExerciseData: (title: string, editedExerciseData: Partial<IExerciseDataProps>) => void
  deleteExerciseData: (title: string) => void
  clearExerciseData: () => void
}

export const useExerciseDataStore = create<IExerciseDataStore>()(
  persist(
    (set) => ({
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
    }),
    {
      name: EXERCISE_DATA,
      storage: createJSONStorage(() => fileSystemStorage as StateStorage),
      merge: (persisted, current) => {
        const p = persisted as Partial<IExerciseDataStore>
        return {
          ...current,
          ...p,
          [EXERCISE_DATA]: p[EXERCISE_DATA] || {},
        }
      },
    },
  ),
)
