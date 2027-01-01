import type { TAdjustment } from '@/shared/body-load'
import { getCompletedSetSeconds } from '@/shared/helpers'
import type { IExerciseProps, ISessionProps, ISetProps } from '@/shared/types'

export interface IPreviousSet {
  id: string
  set: ISetProps
  end: Date
  duration: number
  number: number
}

export interface IHistoryTarget {
  sessionID: string
  exerciseID: string
  setID: string
  start?: Date
}

export const recentSets = (sessions: ISessionProps[], title: string, target?: IHistoryTarget, now = Date.now()) => {
  const before = Math.min(now, target?.start?.valueOf() ?? now)

  return sessions
    .flatMap((session) => historyForMovement(session, title, before, target))
    .sort((a, b) => Number(b.end) - Number(a.end))
    .slice(0, 10)
}

const historyForMovement = (session: ISessionProps, title: string, before: number, target?: IHistoryTarget) =>
  (session.exercises ?? []).filter((exercise) => exercise.title === title).flatMap((exercise) => completedSets(session.id, exercise, before, target))

const completedSets = (sessionID: string, exercise: IExerciseProps, before: number, target?: IHistoryTarget) => {
  const currentExercise = target?.sessionID === sessionID && target.exerciseID === exercise.id

  return (exercise.sets ?? []).flatMap<IPreviousSet>((set, index) => {
    if (currentExercise && set.id === target.setID) return []
    if (set.planned || !set.end || !(set.end.valueOf() <= before)) return []

    const duration = getCompletedSetSeconds(set)
    if (duration === undefined) return []

    return [{ id: JSON.stringify([sessionID, exercise.id, set.id]), set, end: set.end, duration, number: index + 1 }]
  })
}

export interface ICopiedMetrics {
  weight?: string
  reps?: string
  kind?: TAdjustment
  amount?: string
}

export const copyMetrics = (source: ISetProps, timed: boolean, body: boolean): ICopiedMetrics => {
  const fields: ICopiedMetrics = {}
  if (!timed && typeof source.reps === 'number') fields.reps = String(source.reps)
  if (!body && typeof source.weight === 'number') fields.weight = String(source.weight)
  if (body && source.bodyLoad) {
    fields.kind = source.bodyLoad.kind
    fields.amount = source.bodyLoad.kind === 'only' ? '' : String(source.bodyLoad.amount)
  }

  return fields
}
