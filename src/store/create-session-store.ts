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
  createWorkoutStore<TSessionStore<TCollection>>(collection, (mutateStore) => {
    const workouts = { [collection]: [] as ISessionProps[] } as Record<TCollection, ISessionProps[]>
    const mutate: (recipe: (draft: typeof workouts) => void | false) => TWorkoutMutationOutcome = mutateStore

    const inSession = (id: string, edit: (session: ISessionProps) => void | false) =>
      mutate((state) => {
        const session = state[collection].find((entry) => entry.id === id)
        return session ? edit(session) : false
      })

    const inExercise = (sessionID: string, id: string, edit: (exercise: IExerciseProps, session: ISessionProps) => void | false) =>
      inSession(sessionID, (session) => {
        const exercise = session.exercises?.find((entry) => entry.id === id)
        return exercise ? edit(exercise, session) : false
      })

    return {
      ...workouts,
      addSession: (newSession) =>
        mutate((state) => {
          state[collection].push(newSession)
        }),
      editSession: (sessionID, changes) =>
        inSession(sessionID, (session) => {
          Object.assign(session, changes)
        }),
      deleteSession: (sessionID) =>
        mutate((state) => {
          const sessions = state[collection]
          const remaining = sessions.filter((session) => session.id !== sessionID)
          if (remaining.length === sessions.length) return false

          state[collection] = remaining
        }),
      clearSessions: () =>
        mutate((state) => {
          state[collection] = []
        }),

      addExercise: (sessionID, newExercise) =>
        inSession(sessionID, (session) => {
          session.exercises ??= []
          session.exercises.push(newExercise)
        }),
      editExercise: (sessionID, exerciseID, changes) =>
        inExercise(sessionID, exerciseID, (exercise) => {
          Object.assign(exercise, changes)
        }),
      deleteExercise: (sessionID, exerciseID, dissolve) => inSession(sessionID, (session) => removeExercise(session, exerciseID, dissolve)),

      addSet: (sessionID, exerciseID, newSet) =>
        inExercise(sessionID, exerciseID, (exercise) => {
          exercise.sets ??= []
          exercise.sets.push(newSet)
        }),
      editSet: (sessionID, exerciseID, setID, changes) =>
        inExercise(sessionID, exerciseID, (exercise) => {
          const set = exercise.sets?.find((entry) => entry.id === setID)
          if (!set) return false

          Object.assign(set, changes)
        }),
      deleteSet: (sessionID, exerciseID, setID, dissolve) =>
        inExercise(sessionID, exerciseID, (exercise, session) => removeSet(session, exercise, setID, dissolve)),
    }
  })

const removeExercise = (session: ISessionProps, exerciseID: string, dissolve?: string[]) => {
  const remaining = session.exercises?.filter((exercise) => exercise.id !== exerciseID)
  if (!remaining || remaining.length === session.exercises?.length) return false

  if (session.sequences) session.sequences = changeMembership(session, { exerciseID }, dissolve).sequences
  session.exercises = remaining
}

const removeSet = (session: ISessionProps, exercise: IExerciseProps, setID: string, dissolve?: string[]) => {
  const remaining = exercise.sets?.filter((set) => set.id !== setID)
  if (!remaining || remaining.length === exercise.sets?.length) return false

  if (session.sequences) session.sequences = changeMembership(session, { exerciseID: exercise.id, setID }, dissolve).sequences
  exercise.sets = remaining
}
