import { z } from 'zod'

import { Muscles, TrackingModes, Feels, Sides, type TFeel, type TSide } from '../constants'
import { compatible, prescriptionSchema, type TPrescription } from '../prescription'
import { sequenceSchema, validSequences, type TSequence } from '../sequences'

export const titleSchema = z
  .string()
  .min(1)
  .regex(/^(?:\S|\S.*\S)$/)

const position = z.int().positive()
const share = z.number().min(0).max(100)

export const definition = z.strictObject({
  trackingMode: z.enum(TrackingModes).optional(),
  unilateral: z.boolean().optional(),
  bodyWeightRate: z.number().positive().max(100).optional(),
  tensionPercentage: share.optional(),
  loadingDistribution: z.partialRecord(z.enum(Muscles), share).optional(),
})

const side = { left: Sides.Left, right: Sides.Right } as const
const effort = { likeNothing: Feels.LikeNothing, easy: Feels.Easy, ok: Feels.Ok, hard: Feels.Hard, failed: Feels.Failed } as const
const sides = z.enum(['left', 'right']),
  efforts = z.enum(['likeNothing', 'easy', 'ok', 'hard', 'failed'])
const targets = z.strictObject({ ...prescriptionSchema.shape, side: sides.optional(), effort: efforts.optional() })

type TWireTargets = z.infer<typeof targets>

export const internalTargets = ({ side: s, effort: e, ...rest }: TWireTargets): TPrescription => ({
  ...rest,
  ...(s && { side: side[s] }),
  ...(e && { effort: effort[e] }),
})

const wireSide: Record<TSide, TWireTargets['side']> = { Left: 'left', Right: 'right' }
const wireEffort: Record<TFeel, TWireTargets['effort']> = { LikeNothing: 'likeNothing', Easy: 'easy', Ok: 'ok', Hard: 'hard', Failed: 'failed' }

export const publicTargets = ({ side: s, effort: e, ...rest }: TPrescription = {}): TWireTargets => ({
  ...rest,
  ...(s && { side: wireSide[s] }),
  ...(e && { effort: wireEffort[e] }),
})

const ref = z.strictObject({
  exercise: position,
  set: position,
  entry: z.boolean(),
  round: position.optional(),
  groups: z.array(position).optional(),
})

const group = z.strictObject({ title: titleSchema, kind: z.enum(['drop', 'superset', 'custom']).optional() })
const sequence = z.strictObject({ title: titleSchema, order: z.array(ref).nonempty(), groups: z.array(group).optional() })
const comment = z.string().optional()
const exercise = z.strictObject({ title: titleSchema, comment, sets: z.array(targets).nonempty() })

const step = z.strictObject({
  title: titleSchema,
  comment,
  restDaysAfter: z.int().nonnegative().optional(),
  exercises: z.array(exercise).nonempty(),
  sequences: z.array(sequence).optional(),
})

export const metadata = {
  title: titleSchema,
  comment,
  author: z.string().optional(),
  description: z.string().optional(),
  source: z.url().optional(),
  license: z.string().optional(),
  revision: z.string().optional(),
}

export const publicFormat = z.strictObject({
  format: z.literal('DYELryProgram'),
  version: z.literal(1),
  ...metadata,
  exerciseData: z.record(titleSchema, definition).optional(),
  steps: z.array(step).nonempty(),
})

export type TProgramFile = z.infer<typeof publicFormat>
export type TFileStep = TProgramFile['steps'][number]
export type TDefinition = z.infer<typeof definition>

interface ISetID {
  id: string
}

interface ILink {
  id: string
  sets: ISetID[]
}

export const importSequences = (step: TFileStep, exercises: ILink[], createID: () => string): TSequence[] | undefined => {
  return step.sequences?.map((seq) => {
    const groups = seq.groups?.map(({ title, kind }) => ({ id: createID(), title, kind: kind ?? ('custom' as const) })) ?? []
    const order = seq.order.map((item) => {
      const ex = exercises[item.exercise - 1]

      return {
        exerciseID: ex?.id ?? '',
        setID: ex?.sets[item.set - 1]?.id ?? '',
        entry: item.entry,
        ...(item.round && { round: item.round }),
        groups: item.groups?.map((n) => groups[n - 1]?.id ?? '') ?? [],
      }
    })

    return { id: createID(), title: seq.title, order, groups }
  })
}

export const programFileSchema = publicFormat.superRefine((file, ctx) => {
  let counter = 0

  const id = () => String(++counter)

  const used = new Set<string>()

  file.steps.forEach((step, i) => {
    const exercises = step.exercises.map((ex, j) => {
      used.add(ex.title)
      const settings = file.exerciseData && Object.hasOwn(file.exerciseData, ex.title) ? file.exerciseData[ex.title] : undefined

      const sets = ex.sets.map((target, k) => {
        const p = internalTargets(target)
        const path = ['steps', i, 'exercises', j, 'sets', k]
        if (!prescriptionSchema.safeParse(p).success || !compatible(p, settings))
          ctx.addIssue({ code: 'custom', path, message: 'Invalid target or missing movement settings for ' + ex.title })

        return { id: id() }
      })

      return { id: id(), sets }
    })

    const sequences = importSequences(step, exercises, id)

    sequences?.forEach((s, index) => {
      const result = sequenceSchema.safeParse(s)
      if (!result.success || !validSequences({ exercises, sequences: sequences.slice(0, index + 1) }))
        ctx.addIssue({
          code: 'custom',
          path: ['steps', i, 'sequences', index, ...(!result.success ? result.error.issues[0].path : [])],
          message: 'Invalid order, set reference or group',
        })
    })
  })

  Object.keys(file.exerciseData ?? {}).forEach((name) => {
    if (!used.has(name)) ctx.addIssue({ code: 'custom', path: ['exerciseData', name], message: 'Unused movement' })
  })
})

export const estimateDays = (steps: readonly Pick<TFileStep, 'restDaysAfter'>[]) => {
  const gaps = steps.slice(0, -1)
  if (gaps.some((s) => s.restDaysAfter === undefined)) return

  return gaps.reduce((days, s) => days + (s.restDaysAfter ?? 0), steps.length)
}

export const readProgram = (input: unknown) => {
  const header = z.object({ format: z.literal('DYELryProgram'), version: z.int() }).parse(input)
  if (header.version !== 1) throw new RangeError(String(header.version))

  return programFileSchema.parse(input)
}
