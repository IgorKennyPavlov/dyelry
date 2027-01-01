import { z } from 'zod'

import type { ISessionProps } from './types'

const id = z.string().min(1)
export const groupSchema = z.strictObject({ id, title: z.string().trim().min(1), kind: z.enum(['drop', 'superset', 'custom']) })

export const positionSchema = z.strictObject({
  exerciseID: id,
  setID: id,
  entry: z.boolean(),
  round: z.int().positive().optional(),
  groups: z.array(id),
})

export const sequenceSchema = z.strictObject({
  id,
  title: z.string().trim().min(1),
  order: z.array(positionSchema).nonempty(),
  groups: z.array(groupSchema),
})

export type TSequence = z.infer<typeof sequenceSchema>
export type TPosition = z.infer<typeof positionSchema>
export type TGroup = z.infer<typeof groupSchema>
export type TRef = Pick<TPosition, 'exerciseID' | 'setID'>

export const keyOf = ({ exerciseID, setID }: TRef) => JSON.stringify([exerciseID, setID])

export const sameSet = (a: TRef, b: TRef) => a.exerciseID === b.exerciseID && a.setID === b.setID

export const listedSets = (workout: ISessionProps) =>
  workout.exercises?.flatMap(
    (ex, i) =>
      ex.sets?.map((set, j) => ({
        exerciseID: ex.id,
        setID: set.id,
        exercise: ex,
        set,
        exerciseNumber: i + 1,
        number: j + 1,
      })) ?? [],
  ) ?? []

export const inSequence = (workout: ISessionProps, ref: TRef) => workout.sequences?.find((seq) => seq.order.some((pos) => sameSet(pos, ref)))

export const sequenceRows = (workout: ISessionProps, seq: TSequence) => {
  const lookup = new Map(listedSets(workout).map((row) => [keyOf(row), row]))

  return seq.order.flatMap((pos, i) => {
    const row = lookup.get(keyOf(pos))
    return row ? [{ ...row, ...pos, index: i, groups: seq.groups.filter((g) => pos.groups.includes(g.id)) }] : []
  })
}

interface IPositions {
  exercises?: IPositionsExercise[]
  sequences?: TSequence[]
}

interface IPositionsExercise {
  id: string
  sets?: IPositionSet[]
}

interface IPositionSet {
  id: string
}

const unique = (ids: string[]) => new Set(ids).size === ids.length

// Groups nest by containment. They never point at one another, so a cycle cannot be encoded.
export const validSequences = (workout: IPositions) => {
  const sequences = workout.sequences
  if (!sequences?.length) return true

  const addresses = workout.exercises?.flatMap((ex) => ex.sets?.map((s) => keyOf({ exerciseID: ex.id, setID: s.id })) ?? []) ?? []
  const keys = new Set(addresses)
  const used = sequences.flatMap((s) => s.order.map(keyOf))

  return (
    unique(sequences.map((s) => s.id)) &&
    unique(sequences.flatMap((s) => s.groups.map((g) => g.id))) &&
    unique(used) &&
    unique(addresses) &&
    used.every((k) => keys.has(k)) &&
    sequences.every(validGroups)
  )
}

const validGroups = ({ groups, order }: TSequence) => {
  if (!order.at(-1)?.entry) return false

  const ids = new Set(groups.map((group) => group.id))
  const validReferences = (position: TPosition) => unique(position.groups) && position.groups.every((id) => ids.has(id))
  if (!order.every(validReferences)) return false

  const members = groups.map((group) => new Set(order.filter((position) => position.groups.includes(group.id))))
  return members.every((group) => group.size > 0 && members.every((other) => nestedOrSeparate(group, other)))
}

const nestedOrSeparate = (first: Set<TPosition>, second: Set<TPosition>) => {
  const positions = [...first]
  if (!positions.some((position) => second.has(position))) return true

  return positions.every((position) => second.has(position)) || [...second].every((position) => first.has(position))
}

export const compact = (seq: TSequence, order: TPosition[], dissolve: string[] = []): TSequence => {
  const positions = order.map((position, index) => {
    const entry = position.entry || index === order.length - 1
    const removed = position.groups.some((id) => dissolve.includes(id))
    if (!removed && entry === position.entry) return position

    const groups = removed ? position.groups.filter((id) => !dissolve.includes(id)) : position.groups
    return { ...position, entry, groups }
  })
  const active = new Set(positions.flatMap((position) => position.groups))
  const groups = seq.groups.filter((group) => active.has(group.id))

  return { ...seq, order: positions, groups }
}

export const remapSequences = (source: ISessionProps, result: ISessionProps, createID: () => string, selected?: string[]) => {
  const old = listedSets(source).filter((row) => !selected || selected.includes(row.exerciseID))
  const pairs = new Map(listedSets(result).map((row, i) => [keyOf(old[i]), row]))

  return source.sequences?.flatMap((seq) => {
    const ids = new Map(seq.groups.map((g) => [g.id, createID()]))
    const order = seq.order.flatMap((p) => {
      const row = pairs.get(keyOf(p))
      return row ? [{ ...p, exerciseID: row.exerciseID, setID: row.setID, groups: p.groups.map((id) => ids.get(id)!) }] : []
    })

    if (!order.length) return []

    const groups = seq.groups.map((group) => ({ ...group, id: ids.get(group.id)! }))
    const copy = { id: createID(), title: seq.title, groups, order }
    return [compact(copy, order)]
  })
}

export interface IRemoval {
  exerciseID?: string
  setID?: string
  end?: string
}

export const changeMembership = (workout: ISessionProps, removal: IRemoval, dissolve: string[] = []) => {
  const changes = workout.sequences?.map((sequence) => reviewRemoval(workout, sequence, removal, dissolve))

  return {
    sequences: changes?.map(({ sequence }) => sequence).filter((sequence) => sequence.order.length > 0),
    affected: changes?.flatMap(({ affected }) => affected) ?? [],
    singles: changes?.flatMap(({ singles }) => singles) ?? [],
  }
}

type TSequenceRow = ReturnType<typeof sequenceRows>[number]

const reviewRemoval = (workout: ISessionProps, sequence: TSequence, removal: IRemoval, dissolve: string[]) => {
  const rows = sequenceRows(workout, sequence)
  const removed = rows.filter((row) => shouldRemove(row, sequence.id, removal))
  if (!removed.length && !dissolve.length) return { sequence, affected: [], singles: [] }

  const keys = new Set(removed.map(keyOf))
  const order = sequence.order.filter((position) => !keys.has(keyOf(position)))
  const next = compact(sequence, order, dissolve)
  const remaining = rows.filter((row) => !keys.has(keyOf(row)))
  const affectedGroups = new Set(removed.flatMap((row) => row.groups.map((group) => group.id)))

  return {
    sequence: next,
    affected: removed.map(describePosition),
    singles: next.groups.filter((group) => affectedGroups.has(group.id) && hasSingleMember(remaining, group.id)),
  }
}

const shouldRemove = (row: TSequenceRow, sequenceID: string, removal: IRemoval) => {
  if (removal.end) return sequenceID === removal.end && !row.set.start

  return row.exerciseID === removal.exerciseID && (!removal.setID || row.setID === removal.setID)
}

const describePosition = ({ exercise, number, round, groups }: TSequenceRow) =>
  [exercise.title + ' #' + number, round && '↻ ' + round, ...groups.map((group) => group.title)].filter(Boolean).join(' · ')

const hasSingleMember = (rows: TSequenceRow[], groupID: string) => {
  const members = rows.filter((row) => row.groups.some((group) => group.id === groupID))
  return members.length === 1 || members.filter((row) => row.set.end).length === 1
}
