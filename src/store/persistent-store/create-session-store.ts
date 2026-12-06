import { produce } from 'immer'

import { createWorkoutStore } from './create-workout-store'
import type { SESSIONS, TEMPLATES } from '../keys'

import type { ISessionProps, IExerciseProps, ISetProps } from '@/global/types'

type TSessionCollection = typeof SESSIONS | typeof TEMPLATES

interface ISessionActions {
  addSession: (newSession: ISessionProps) => void
  editSession: (sessionId: string, editedSession: Partial<ISessionProps>) => void
  deleteSession: (sessionId: string) => void
  addExercise: (sessionId: string, newExercise: IExerciseProps) => void
  editExercise: (sessionId: string, exerciseId: string, editedExercise: Partial<IExerciseProps>) => void
  deleteExercise: (sessionId: string, exerciseId: string) => void
  addSet: (sessionId: string, exerciseId: string, newSet: ISetProps) => void
  editSet: (sessionId: string, exerciseId: string, setId: string, updatedSet: Partial<ISetProps>) => void
  deleteSet: (sessionId: string, exerciseId: string, setId: string) => void
  clearSessions: () => void
}

type TSessionStore<TCollection extends TSessionCollection> = Record<TCollection, ISessionProps[]> & ISessionActions

export const createSessionStore = <TCollection extends TSessionCollection>(collection: TCollection) =>
  createWorkoutStore<TSessionStore<TCollection>>()(collection, (set) => {
    const workouts = { [collection]: [] as ISessionProps[] } as Record<TCollection, ISessionProps[]>
    const mutate = (recipe: (draft: Record<TCollection, ISessionProps[]>) => void) => set((state) => produce(state, recipe))

    return {
      ...workouts,
      addSession: (newSession) =>
        mutate((state) => {
          state[collection].push(newSession)
        }),
      editSession: (sessionId, editedSession) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)

          if (!session) return

          Object.assign(session, editedSession)
        }),
      deleteSession: (sessionId) =>
        mutate((state) => {
          state[collection] = state[collection].filter((s) => s.id !== sessionId)
        }),
      addExercise: (sessionId, newExercise) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)

          if (!session) return

          if (!session.exercises) {
            session.exercises = []
          }

          session.exercises.push(newExercise)
        }),
      editExercise: (sessionId, exerciseId, editedExercise) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)
          const exercise = session?.exercises?.find((e) => e.id === exerciseId)

          if (!exercise) return

          Object.assign(exercise, editedExercise)
        }),
      deleteExercise: (sessionId, exerciseId) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)

          if (!session) return

          session.exercises = session.exercises?.filter((e) => e.id !== exerciseId)
        }),
      addSet: (sessionId, exerciseId, newSet) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)
          const exercise = session?.exercises?.find((e) => e.id === exerciseId)

          if (!exercise) return

          if (!exercise.sets) {
            exercise.sets = []
          }

          exercise.sets.push(newSet)
        }),
      editSet: (sessionId, exerciseId, setId, updatedSet) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)
          const exercise = session?.exercises?.find((e) => e.id === exerciseId)
          const targetSet = exercise?.sets?.find((s) => s.id === setId)

          if (!targetSet) return

          Object.assign(targetSet, updatedSet)
        }),
      deleteSet: (sessionId, exerciseId, setId) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)
          const exercise = session?.exercises?.find((e) => e.id === exerciseId)

          if (!exercise) return

          exercise.sets = exercise.sets?.filter((s) => s.id !== setId)
        }),
      clearSessions: () =>
        mutate((state) => {
          state[collection] = []
        }),
    }
  })
