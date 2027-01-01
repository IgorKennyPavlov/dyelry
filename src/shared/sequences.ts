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
    sequences.every((seq) => {
      const names = new Set(seq.groups.map((g) => g.id))
      if (!seq.order.at(-1)?.entry || !seq.order.every((p) => unique(p.groups) && p.groups.every((id) => names.has(id)))) return false

      const sets = seq.groups.map((group) => seq.order.filter((p) => p.groups.includes(group.id)))

      return sets.every(
        (a) => a.length > 0 && sets.every((b) => !b.some((p) => a.includes(p)) || b.every((p) => a.includes(p)) || a.every((p) => b.includes(p))),
      )
    })
  )
}

export const compact = (seq: TSequence, order: TPosition[], dissolve: string[] = []): TSequence => {
  const positions = order.map((p, i) => ({ ...p, entry: p.entry || i === order.length - 1, groups: p.groups.filter((id) => !dissolve.includes(id)) }))
  const active = new Set(positions.flatMap((p) => p.groups))

  return { ...seq, order: positions, groups: seq.groups.filter((g) => active.has(g.id)) }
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

    return order.length ? [compact({ ...seq, id: createID(), groups: seq.groups.map((g) => ({ ...g, id: ids.get(g.id)! })) }, order)] : []
  })
}

export interface IRemoval {
  exerciseID?: string
  setID?: string
  end?: string
}

export const changeMembership = (workout: ISessionProps, removal: IRemoval, dissolve: string[] = []) => {
  const affected: string[] = []
  const singles: TGroup[] = []

  const sequences = workout.sequences?.flatMap((seq) => {
    const rows = sequenceRows(workout, seq)
    const removed = rows.filter((r) =>
      removal.end ? seq.id === removal.end && !r.set.start : r.exerciseID === removal.exerciseID && (!removal.setID || r.setID === removal.setID),
    )
    if (!removed.length && !dissolve.length) return [seq]

    const keys = new Set(removed.map(keyOf))

    removed.forEach((r) =>
      affected.push([r.exercise.title + ' #' + r.number, r.round && '↻ ' + r.round, ...r.groups.map((g) => g.title)].filter(Boolean).join(' · ')),
    )

    const next = compact(
      seq,
      seq.order.filter((p) => !keys.has(keyOf(p))),
      dissolve,
    )

    next.groups.forEach((g) => {
      if (!removed.some((r) => r.groups.some((group) => group.id === g.id))) return

      const remaining = rows.filter((r) => !keys.has(keyOf(r)) && r.groups.some((group) => group.id === g.id))
      if (remaining.length === 1 || remaining.filter((r) => r.set.end).length === 1) singles.push(g)
    })

    return next.order.length ? [next] : []
  })

  return { sequences, affected, singles }
}
