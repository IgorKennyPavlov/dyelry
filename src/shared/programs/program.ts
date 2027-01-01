import { z } from 'zod'

import { metadata, definition, titleSchema, programFileSchema, publicTargets, internalTargets, importSequences, type TProgramFile } from './format'
import { Sides } from '../constants'
import { configuration, type TMovements } from '../movements'
import { prescriptionSchema, compatible } from '../prescription'
import { sequenceSchema, validSequences } from '../sequences'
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

  const workouts = steps.map((step) => {
    const exercises = step.exercises.map((ex) => ({
      id: createID(),
      title: ex.title,
      guidance: ex.comment,
      sets: ex.sets.map((raw) => {
        const p = internalTargets(raw)
        return { id: createID(), ...(p.side && { side: p.side }), ...(Object.keys(p).length && { prescription: p }) }
      }),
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
  })

  return { id: createID(), ...info, next: 0, requirements: exerciseData ?? {}, steps: workouts }
}

export const missingSettings = (steps: TStep[], settings: TMovements) =>
  Array.from(
    new Set(
      steps.flatMap((step) =>
        step.exercises.filter((e) => e.sets.some((s) => !compatible(s.prescription ?? {}, configuration(settings, e.title)))).map((e) => e.title),
      ),
    ),
  )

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

  const steps = program.steps.map((s) => {
    const exercises = s.exercises.map((e) => ({ title: e.title, comment: e.guidance, sets: e.sets.map((set) => publicTargets(set.prescription)) }))
    const sequences = s.sequences?.map((seq) => ({
      title: seq.title,
      groups: seq.groups.map(({ kind, title }) => ({ kind, title })),
      order: seq.order.map((p) => {
        const i = s.exercises.findIndex((e) => e.id === p.exerciseID)

        return {
          exercise: i + 1,
          set: s.exercises[i].sets.findIndex((entry) => entry.id === p.setID) + 1,
          entry: p.entry,
          round: p.round,
          groups: p.groups.map((id) => seq.groups.findIndex((g) => g.id === id) + 1),
        }
      }),
    }))

    return { title: s.title, comment: s.guidance, restDaysAfter: s.restDaysAfter, exercises, sequences }
  })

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

export const programsSchema = z.array(storedProgram).refine((programs) => {
  const ids = programs.flatMap((p) => [
    p.id,
    ...p.steps.flatMap((s) => [s.id, ...s.exercises.flatMap((e) => [e.id, ...e.sets.map((set) => set.id)])]),
  ])

  return (
    new Set(ids).size === ids.length &&
    new Set(programs.map((p) => p.title)).size === programs.length &&
    programs.every((p) => {
      if (p.next !== null && p.next >= p.steps.length) return false

      return p.steps.every((s) =>
        s.exercises.every((e) =>
          e.sets.every(
            (set) =>
              set.side === set.prescription?.side &&
              compatible(
                set.prescription ?? {},
                e.originalRequirement ?? (Object.hasOwn(p.requirements, e.title) ? p.requirements[e.title] : undefined),
              ),
          ),
        ),
      )
    })
  )
})
