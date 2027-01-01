import { createWorkoutStore, type TWorkoutMutationOutcome } from './create-workout-store'
import { PROGRAMS } from './keys'

import type { TProgram } from '@/shared/programs/program'

interface IPrograms {
  programs: TProgram[]
  update: (expected: TProgram, next?: TProgram) => TWorkoutMutationOutcome
}

export const useProgramsStore = createWorkoutStore<IPrograms>()(PROGRAMS, (mutate) => ({
  programs: [],
  update: (expected, next) => {
    if (!useProgramsStore.getState().programs.includes(expected)) return 'failure'

    return mutate((state) => {
      const index = state.programs.findIndex((p) => p.id === expected.id)
      if (index < 0) return false
      if (next) state.programs[index] = next
      else state.programs.splice(index, 1)
    })
  },
}))
