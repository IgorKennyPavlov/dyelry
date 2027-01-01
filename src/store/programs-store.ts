import { createWorkoutStore, type TWorkoutMutationOutcome } from './create-workout-store'
import { PROGRAMS } from './keys'

import type { TProgram, TProgramDetails } from '@/shared/programs/program'

interface IPrograms {
  programs: TProgram[]
  editDetails: (expected: TProgram, details: TProgramDetails) => TWorkoutMutationOutcome
  saveStep: (expected: TProgram, next: TProgram) => TWorkoutMutationOutcome
  deleteProgram: (expected: TProgram) => TWorkoutMutationOutcome
  setNextStep: (expected: TProgram, index: number) => TWorkoutMutationOutcome
  toggleStepTaken: (expected: TProgram, stepID: string) => TWorkoutMutationOutcome
  clearTaken: (expected: TProgram) => TWorkoutMutationOutcome
}

export const useProgramsStore = createWorkoutStore<IPrograms>(PROGRAMS, (mutate) => {
  const change = (expected: TProgram, edit: (programs: TProgram[], index: number) => void | false): TWorkoutMutationOutcome => {
    // Check the saved version before Immer wraps the Program in a draft.
    const index = useProgramsStore.getState().programs.indexOf(expected)
    if (index < 0) return 'failure'

    return mutate(({ programs }) => edit(programs, index))
  }

  const editProgram = (expected: TProgram, edit: (program: TProgram) => void | false) => change(expected, (programs, index) => edit(programs[index]))

  return {
    programs: [],
    editDetails: (expected, details) =>
      editProgram(expected, (program) => {
        Object.assign(program, details)
      }),
    saveStep: (expected, next) =>
      change(expected, (programs, index) => {
        programs[index] = next
      }),
    deleteProgram: (expected) =>
      change(expected, (programs, index) => {
        programs.splice(index, 1)
      }),

    setNextStep: (expected, index) =>
      editProgram(expected, (program) => {
        if (!program.steps[index]) return false
        program.next = index
      }),
    toggleStepTaken: (expected, stepID) =>
      editProgram(expected, (program) => {
        const step = program.steps.find((item) => item.id === stepID)
        if (!step) return false

        step.taken = !step.taken
      }),
    clearTaken: (expected) =>
      editProgram(expected, (program) => {
        program.steps.forEach((step) => {
          step.taken = false
        })
      }),
  }
})
