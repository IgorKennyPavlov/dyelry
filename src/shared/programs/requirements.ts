import type { TDefinition } from './format'
import type { TProgram, TStep } from './program'
import { configuration, type TMovements } from '../movements'
import { compatible } from '../prescription'

type TExercise = TStep['exercises'][number]

export const incompatibleTitles = (program: TProgram, settings: TMovements, steps = program.steps) => {
  const exercises = steps.flatMap((step) => step.exercises)
  const incompatible = exercises.filter((exercise) => needsSettings(exercise, program, settings))

  return Array.from(new Set(incompatible.map(({ title }) => title)))
}

const needsSettings = (exercise: TExercise, program: TProgram, settings: TMovements) => {
  const local = configuration(settings, exercise.title)
  const wanted = exercise.originalRequirement ?? requirementFor(program, exercise.title)
  if (!local && (wanted?.unilateral || wanted?.bodyWeightRate || wanted?.trackingMode === 'Time')) return true

  return exercise.sets.some((set) => !compatible(set.prescription ?? {}, local))
}

const requirementFor = (program: TProgram, title: string) => (Object.hasOwn(program.requirements, title) ? program.requirements[title] : undefined)

export const renamePrograms = (programs: TProgram[], source: string, destination?: string) => {
  const steps = programs.flatMap((program) => program.steps)
  const counts = steps.map((step) => step.exercises.filter(({ title }) => title === source).length)
  const occurrences = counts.reduce((total, count) => total + count, 0)

  return {
    programs: destination && occurrences ? programs.map((program) => renameInProgram(program, source, destination)) : programs,
    steps: counts.filter(Boolean).length,
    occurrences,
  }
}

const renameInProgram = (program: TProgram, source: string, destination: string) => {
  const exercises = program.steps.flatMap((step) => step.exercises)
  if (!exercises.some(({ title }) => title === source)) return program

  const previous = requirementFor(program, source)
  const merging = exercises.some(({ title }) => title === destination)
  const requirements = { ...program.requirements }
  delete requirements[source]

  // Merged occurrences keep their own requirements even when the destination differs.
  const preserve = merging ? (previous ?? {}) : undefined
  const steps = program.steps.map((step) => renameInStep(step, source, destination, preserve))

  return { ...program, steps, requirements: previous && !merging ? { ...requirements, [destination]: previous } : requirements }
}

const renameInStep = (step: TStep, source: string, destination: string, preserve?: TDefinition): TStep => {
  if (!step.exercises.some(({ title }) => title === source)) return step

  const exercises = step.exercises.map((exercise) => {
    if (exercise.title !== source) return exercise

    const renamed = { ...exercise, title: destination }
    if (!preserve) return renamed

    return { ...renamed, originalRequirement: exercise.originalRequirement ?? preserve }
  })

  return { ...step, exercises }
}
