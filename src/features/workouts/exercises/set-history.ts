import type { ISessionProps, ISetProps } from '@/global/types'

export type TStatus = 'planned' | 'running' | 'details' | 'completed'

export interface IHistoryRow {
  set: ISetProps
  number: number
  status: TStatus
  restSeconds?: number
  liveSince?: Date
}

const statusOf = (set: ISetProps, template: boolean, timed: boolean): TStatus => {
  if (template) return 'planned'
  if (!set.end) return set.start ? 'running' : 'planned'
  return (!set.bodyLoad && set.weight === undefined) || (!timed && set.reps === undefined) ? 'details' : 'completed'
}

export const setHistory = (
  session: ISessionProps | undefined,
  exerciseID: string,
  template: boolean,
  timed: boolean,
  sessions: ISessionProps[],
): IHistoryRow[] => {
  const exercises = session?.exercises ?? []
  const sets = exercises.find(({ id }) => id === exerciseID)?.sets ?? []
  const timeline = template
    ? []
    : exercises
        .flatMap((exercise) => exercise.sets ?? [])
        .filter((set) => set.start)
        .sort((a, b) => Number(a.start) - Number(b.start))
  const positions = new Map(timeline.map((set, index) => [set, index]))
  return sets.map((set, index) => {
    const row: IHistoryRow = { set, number: index + 1, status: statusOf(set, template, timed) }
    const position = positions.get(set)
    if (position === undefined || !set.end || Number(set.end) < Number(set.start)) return row
    const next = timeline[position + 1]?.start
    if (!next) {
      const newerActivity = sessions.some(
        (other) =>
          other.id !== session?.id &&
          other.exercises?.some((exercise) => exercise.sets?.some((candidate) => candidate.start && Number(candidate.start) >= Number(set.start))),
      )
      if (!newerActivity) row.liveSince = set.end
    } else if (next >= set.end) row.restSeconds = Math.floor((Number(next) - Number(set.end)) / 1000)
    return row
  })
}

export const nextSet = (rows: IHistoryRow[]) =>
  rows.find((row) => row.status === 'running') ?? rows.find((row) => row.status === 'details') ?? rows.find((row) => row.status === 'planned')
