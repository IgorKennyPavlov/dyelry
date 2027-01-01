import { z } from 'zod'

import {
  metadata,
  definition,
  titleSchema,
  programFileSchema,
  publicTargets,
  internalTargets,
  importSequences,
  type TFileStep,
  type TProgramFile,
  type TWireTargets,
} from './format'
import { Sides } from '../constants'
import { configuration, type TMovements } from '../movements'
import { prescriptionSchema, compatible } from '../prescription'
import { sequenceSchema, validSequences, type TSequence } from '../sequences'
import type { ISessionProps } from '../types'

const id = z.string().min(1)
const guidance = z.string().optional()
const set = z.strictObject({ id, prescription: prescriptionSchema.optional(), side: z.enum(Sides).optional() })
const exercise = z.strictObject({ id, originalRequirement: definition.optional(), title: titleSchema, guidance, sets: z.array(set).nonempty() })

export const stepSchema = z
  .strictObject({
    id,
    title: titleSchema,
    guidance,
    exercises: z.array(exercise).nonempty(),
    sequences: z.array(sequenceSchema).optional(),
    restDaysAfter: z.int().nonnegative().optional(),
    taken: z.boolean(),
  })
  .refine(validSequences)

export type TStep = z.infer<typeof stepSchema>

export const programDetails = z.strictObject(metadata)
export type TProgramDetails = z.infer<typeof programDetails>

export const storedProgram = z.strictObject({
  id,
  ...metadata,
  steps: z.array(stepSchema).nonempty(),
  next: z.int().nonnegative().nullable(),
  lastUse: z.number().nonnegative().optional(),
  requirements: z.record(titleSchema, definition),
})

export type TProgram = z.infer<typeof storedProgram>

export const programTitles = (steps: ISessionProps[]) => Array.from(new Set(steps.flatMap((s) => s.exercises?.map((e) => e.title) ?? [])))

export const localProgram = (file: TProgramFile, createID: () => string): TProgram => {
  const { steps, exerciseData, title, author, description, source, revision, license, comment } = file
  const info = { title, author, description, source, revision, license, comment }

  const workouts = steps.map((step) => importStep(step, createID))

  return { id: createID(), ...info, next: 0, requirements: exerciseData ?? {}, steps: workouts }
}

const importStep = (step: TFileStep, createID: () => string): TStep => {
  const exercises = step.exercises.map((exercise) => ({
    id: createID(),
    title: exercise.title,
    guidance: exercise.comment,
    sets: exercise.sets.map((target) => importSet(target, createID())),
  }))
  const sequences = importSequences(step, exercises, createID)

  return {
    id: createID(),
    title: step.title,
    guidance: step.comment,
    restDaysAfter: step.restDaysAfter,
    taken: false,
    exercises,
    ...(sequences && { sequences }),
  }
}

const importSet = (target: TWireTargets, id: string) => {
  const prescription = internalTargets(target)

  return { id, ...(prescription.side && { side: prescription.side }), ...(Object.keys(prescription).length && { prescription }) }
}

export const missingSettings = (steps: TStep[], settings: TMovements) => {
  const exercises = steps.flatMap((step) => step.exercises)
  const missing = exercises.filter(({ title, sets }) => {
    const local = configuration(settings, title)
    return sets.some((set) => !compatible(set.prescription ?? {}, local))
  })

  return Array.from(new Set(missing.map(({ title }) => title)))
}

export const publicProgram = (program: TProgram, settings?: TMovements) => {
  const { title, author, description, source, revision, license, comment } = program
  const data = programTitles(program.steps).flatMap((name) => {
    const local = settings && configuration(settings, name)
    const saved = Object.hasOwn(program.requirements, name) ? program.requirements[name] : undefined
    if (!local) return saved ? [[name, saved]] : []

    const { bodyWeightRate, loadingDistribution, ...details } = local
    const shares = Object.fromEntries(Object.entries(loadingDistribution).filter(([, v]) => typeof v === 'number'))

    return [[name, { ...details, ...(bodyWeightRate && { bodyWeightRate }), loadingDistribution: shares }]]
  })

  const steps = program.steps.map(exportStep)

  return programFileSchema.parse({
    format: 'DYELryProgram',
    version: 1,
    title,
    author,
    description,
    source,
    revision,
    license,
    comment,
    ...(data.length && { exerciseData: Object.fromEntries(data) }),
    steps,
  })
}

const exportStep = (step: TStep): TFileStep => {
  const exercises = step.exercises.map((exercise) => ({
    title: exercise.title,
    comment: exercise.guidance,
    sets: exercise.sets.map((set) => publicTargets(set.prescription)),
  }))
  const sequences = step.sequences?.map((sequence) => exportSequence(sequence, step))

  return { title: step.title, comment: step.guidance, restDaysAfter: step.restDaysAfter, exercises, sequences }
}

const exportSequence = (sequence: TSequence, step: TStep) => {
  const groups = sequence.groups.map(({ kind, title }) => ({ kind, title }))
  const groupNumber = (id: string) => sequence.groups.findIndex((group) => group.id === id) + 1
  const order = sequence.order.map((position) => {
    const index = step.exercises.findIndex((exercise) => exercise.id === position.exerciseID)
    const set = step.exercises[index].sets.findIndex((entry) => entry.id === position.setID)

    return { exercise: index + 1, set: set + 1, entry: position.entry, round: position.round, groups: position.groups.map(groupNumber) }
  })

  return { title: sequence.title, groups, order }
}

export const programsSchema = z.array(storedProgram).refine((programs) => {
  const ids = programs.flatMap(programIDs)
  const titles = programs.map((program) => program.title)

  return new Set(ids).size === ids.length && new Set(titles).size === titles.length && programs.every(validProgram)
})

const programIDs = (program: TProgram) => {
  const exercises = program.steps.flatMap((step) => step.exercises)
  const sets = exercises.flatMap((exercise) => exercise.sets)

  return [program.id, ...program.steps.map((step) => step.id), ...exercises.map((exercise) => exercise.id), ...sets.map((set) => set.id)]
}

const validProgram = (program: TProgram) => {
  if (program.next !== null && program.next >= program.steps.length) return false

  const exercises = program.steps.flatMap((step) => step.exercises)
  return exercises.every(({ title, sets, originalRequirement }) => {
    const saved = Object.hasOwn(program.requirements, title) ? program.requirements[title] : undefined
    const settings = originalRequirement ?? saved

    return sets.every((set) => set.side === set.prescription?.side && compatible(set.prescription ?? {}, settings))
  })
}
