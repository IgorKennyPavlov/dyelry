import { createWorkoutStore } from './create-workout-store'
import type { TWorkoutMutationOutcome } from './create-workout-store'
import type { SESSIONS, TEMPLATES } from './keys'

import { changeMembership } from '@/shared/sequences'
import type { ISessionProps, IExerciseProps, ISetProps } from '@/shared/types'

type TSessionCollection = typeof SESSIONS | typeof TEMPLATES

interface ISessionActions {
  addSession: (newSession: ISessionProps) => TWorkoutMutationOutcome
  editSession: (sessionId: string, editedSession: Partial<ISessionProps>) => TWorkoutMutationOutcome
  deleteSession: (sessionId: string) => TWorkoutMutationOutcome
  addExercise: (sessionId: string, newExercise: IExerciseProps) => TWorkoutMutationOutcome
  editExercise: (sessionId: string, exerciseId: string, editedExercise: Partial<IExerciseProps>) => TWorkoutMutationOutcome
  deleteExercise: (sessionId: string, exerciseId: string, dissolve?: string[]) => TWorkoutMutationOutcome
  addSet: (sessionId: string, exerciseId: string, newSet: ISetProps) => TWorkoutMutationOutcome
  editSet: (sessionId: string, exerciseId: string, setId: string, updatedSet: Partial<ISetProps>) => TWorkoutMutationOutcome
  deleteSet: (sessionId: string, exerciseId: string, setId: string, dissolve?: string[]) => TWorkoutMutationOutcome
  clearSessions: () => void
}

type TSessionStore<TCollection extends TSessionCollection> = Record<TCollection, ISessionProps[]> & ISessionActions

export const createSessionStore = <TCollection extends TSessionCollection>(collection: TCollection) =>
  createWorkoutStore<TSessionStore<TCollection>>()(collection, (mutateStore) => {
    const workouts = { [collection]: [] as ISessionProps[] } as Record<TCollection, ISessionProps[]>
    const mutate: (recipe: (draft: typeof workouts) => void | false) => TWorkoutMutationOutcome = mutateStore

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

          if (!session) return false

          Object.assign(session, editedSession)
        }),
      deleteSession: (sessionId) =>
        mutate((state) => {
          const sessions = state[collection]
          const remaining = sessions.filter((s) => s.id !== sessionId)
          if (remaining.length === sessions.length) return false
          state[collection] = remaining
        }),
      addExercise: (sessionId, newExercise) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)

          if (!session) return false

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

          if (!exercise) return false

          Object.assign(exercise, editedExercise)
        }),
      deleteExercise: (sessionId, exerciseId, dissolve) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)

          if (!session?.exercises) return false

          const remaining = session.exercises.filter((e) => e.id !== exerciseId)
          if (remaining.length === session.exercises.length) return false
          if (session.sequences) session.sequences = changeMembership(session, { exerciseID: exerciseId }, dissolve).sequences
          session.exercises = remaining
        }),
      addSet: (sessionId, exerciseId, newSet) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)
          const exercise = session?.exercises?.find((e) => e.id === exerciseId)

          if (!exercise) return false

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

          if (!targetSet) return false

          Object.assign(targetSet, updatedSet)
        }),
      deleteSet: (sessionId, exerciseId, setId, dissolve) =>
        mutate((state) => {
          const sessions = state[collection]
          const session = sessions.find((s) => s.id === sessionId)
          const exercise = session?.exercises?.find((e) => e.id === exerciseId)

          if (!exercise?.sets) return false

          const remaining = exercise.sets.filter((s) => s.id !== setId)
          if (remaining.length === exercise.sets.length) return false
          if (session?.sequences) session.sequences = changeMembership(session, { exerciseID: exerciseId, setID: setId }, dissolve).sequences
          exercise.sets = remaining
        }),
      clearSessions: () =>
        mutate((state) => {
          state[collection] = []
        }),
    }
  })
