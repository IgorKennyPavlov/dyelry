import { z } from 'zod'

import { stageSet } from './drop'

import { groupBy } from '@/shared/group-by'
import { configuration, type TMovements } from '@/shared/movements'
import { compatible, prescriptionSchema } from '@/shared/prescription'
import { sequenceSchema, validSequences, type TGroup } from '@/shared/sequences'
import type { ISessionProps } from '@/shared/types'

const row = z.strictObject({ title: z.string().trim().min(1), targets: z.array(prescriptionSchema).nonempty() })
export const supersetSchema = z.strictObject({ title: z.string().trim().min(1), rounds: z.number().int().positive(), rows: z.array(row).min(2) })

export type TRoundDraft = z.infer<typeof row>
type TPlan = z.infer<typeof supersetSchema>

export const addSuperset = (workout: ISessionProps, plan: TPlan, settings: TMovements, createID: () => string, dropLabel: string) => {
  const { title, rounds, rows } = supersetSchema.parse(plan)
  rows.forEach((row) => validateTargets(row, settings))

  const outer: TGroup = { id: createID(), title, kind: 'superset' }
  const sequenceID = createID()
  const titles = new Set(rows.map((row) => row.title))
  const exerciseIDs = new Map(Array.from(titles, (name) => [name, createID()]))

  const positions = expandRounds(rows, rounds).map((position) => buildPosition(position, outer.id, dropLabel, createID))
  const byTitle = groupBy(positions, (position) => position.title)
  const exercises = Array.from(byTitle, ([title, entries]) => ({
    id: exerciseIDs.get(title)!,
    title,
    sets: entries.flatMap((entry) => entry.sets),
  }))

  const sequence = sequenceSchema.parse({
    id: sequenceID,
    title,
    groups: [outer, ...positions.flatMap(({ drop }) => drop ?? [])],
    order: positions.flatMap((position) => setOrder(position, exerciseIDs.get(position.title)!)),
  })

  const next = {
    ...workout,
    exercises: [...(workout.exercises ?? []), ...exercises],
    sequences: [...(workout.sequences ?? []), sequence],
  }
  if (!validSequences(next)) throw new Error('Invalid superset')

  return next
}

const validateTargets = ({ title, targets }: TRoundDraft, settings: TMovements) => {
  const movement = configuration(settings, title)
  if (targets.some((target) => target.side || !compatible(target, movement))) throw new Error('Invalid movement targets')
}

const expandRounds = (rows: TRoundDraft[], rounds: number) =>
  Array.from({ length: rounds }, (_, i) => i + 1).flatMap((round) =>
    rows.map((row, index) => ({ ...row, round, lastInRound: index === rows.length - 1 })),
  )

type TRoundPosition = ReturnType<typeof expandRounds>[number]

const buildPosition = (position: TRoundPosition, outerID: string, dropLabel: string, createID: () => string) => {
  const { title, targets, round, lastInRound } = position
  const drop = targets.length > 1 ? { id: createID(), title: [dropLabel, title, round].join(' · '), kind: 'drop' } : undefined
  const sets = targets.map((target) => stageSet(target, createID()))

  return { title, round, lastInRound, sets, drop, groups: drop ? [outerID, drop.id] : [outerID] }
}

const setOrder = ({ sets, round, lastInRound, groups }: ReturnType<typeof buildPosition>, exerciseID: string) =>
  sets.map((set, index) => ({
    exerciseID,
    setID: set.id,
    entry: lastInRound && index === sets.length - 1,
    round,
    groups,
  }))
