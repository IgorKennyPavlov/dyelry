import { z } from 'zod'

import { calendarDay, type IRange } from '../period/period'

import { reportWeight } from '@/shared/body-load'
import { Feels, TrackingModes, Sides } from '@/shared/constants'
import { getCompletedSetSeconds, getSessionInterval } from '@/shared/helpers'
import { configuration, type TMovements } from '@/shared/movements'
import type { IExerciseProps, ISessionProps, ISetProps } from '@/shared/types'

export const dateText = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10)

export const inPeriod = (day: number, range?: IRange) => !range || (day >= calendarDay(range.from) && day < calendarDay(range.until))

export const liftSchema = z.object({
  day: z.int(),
  movement: z.string(),
  session: z.string(),
  exercise: z.string(),
  set: z.string(),
  position: z.int(),
  side: z.enum(Sides).optional(),
  timed: z.boolean(),
  body: z.boolean(),
  effort: z.enum(Feels).optional(),
  kg: z.number().optional(),
  amount: z.number().optional(),
  seconds: z.number().optional(),
  start: z.number().optional(),
  end: z.number().optional(),
  fraction: z.number().optional(),
  distribution: z.record(z.string(), z.number().nullable()),
  grouped: z.boolean(),
  interrupted: z.boolean(),
})
export type TLift = z.infer<typeof liftSchema>

export const groupKey = (lift: TLift) => JSON.stringify([lift.movement, lift.side, lift.timed, lift.body])
export const occurrence = (lift: TLift) => JSON.stringify([lift.session, lift.exercise])
export const sourceKey = (lift: TLift) => JSON.stringify([lift.session, lift.exercise, lift.set])

const interleaved = (exercise: IExerciseProps, others: ISetProps[]) => {
  const sets = exercise.sets ?? []
  const first = sets.find((set) => !set.planned)?.start
  const last = sets.findLast((set) => !set.planned)?.end
  if (!first || !last) return true

  return others.some(({ start, end, planned }) => !planned && start && start < last && (!end || end > first))
}

export const evidence = (session: ISessionProps, data: TMovements, includeRunning = false): TLift[] => {
  const [date] = getSessionInterval(session)
  if (!date) return []

  const exercises = session.exercises ?? []
  return exercises.flatMap((exercise) => {
    const settings = configuration(data, exercise.title)
    const timed = settings?.trackingMode === TrackingModes.Time
    const grouped = session.sequences?.some((seq) => seq.order.some((row) => row.exerciseID === exercise.id)) ?? false
    const others = exercises.filter((other) => other !== exercise).flatMap((other) => other.sets ?? [])
    const interrupted = interleaved(exercise, others)

    return (exercise.sets ?? []).flatMap((set, position) => {
      if (set.planned || (!includeRunning && set.start && !set.end)) return []
      const seconds = getCompletedSetSeconds(set)
      const amount = timed ? seconds : (set.reps ?? undefined)

      return [
        {
          day: calendarDay(date),
          movement: exercise.title,
          session: session.id,
          exercise: exercise.id,
          set: set.id,
          position,
          side: set.side,
          timed,
          body: !!set.bodyLoad,
          effort: set.feels,
          kg: reportWeight(set, settings?.bodyWeightRate),
          amount,
          seconds,
          start: set.start?.valueOf(),
          end: set.end?.valueOf(),
          fraction: settings ? settings.tensionPercentage / 100 : undefined,
          distribution: settings?.loadingDistribution ?? {},
          grouped,
          interrupted,
        },
      ]
    })
  })
}

export const tension = (lift: TLift) => (lift.seconds === undefined || lift.fraction === undefined ? undefined : lift.seconds * lift.fraction)
export const volume = (lift: TLift) => (lift.timed || lift.amount === undefined || lift.kg === undefined ? undefined : lift.amount * lift.kg)
export const loadExposure = (lift: TLift) => {
  const seconds = tension(lift)
  return seconds === undefined || lift.kg === undefined ? undefined : seconds * lift.kg
}

export const completed = (lift: TLift) => (lift.kg ?? 0) > 0 && (lift.amount ?? 0) > 0
export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

export const timing = (sets: TLift[]) => {
  if (!sets.length || sets.some((s) => s.grouped || s.interrupted || s.seconds === undefined)) return
  const gaps = sets.slice(1).map((s, i) => (s.start! - sets[i].end!) / 1000)
  if (gaps.some((gap) => gap < 0)) return

  return { elapsed: (sets.at(-1)!.end! - sets[0].start!) / 1000, rest: sum(gaps), gaps }
}
