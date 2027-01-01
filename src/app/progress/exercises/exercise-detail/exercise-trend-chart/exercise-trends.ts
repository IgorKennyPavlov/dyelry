import { selectSessions } from '@/app/progress/period/period'
import type { IRange } from '@/app/progress/period/period'
import { countsForMaxWeight, reportWeight, type TBodyLoad } from '@/shared/body-load'
import { Sides, TrackingModes } from '@/shared/constants'
import type { TSide, TTrackingMode } from '@/shared/constants'
import { getCompletedSetSeconds, getSessionInterval } from '@/shared/helpers'
import type { ISessionProps, ISetProps } from '@/shared/types'

export interface IExerciseTrendSet {
  id: string
  slotId: string
  key: string
  side?: TSide
  bodyLoad?: TBodyLoad
  weight: number | null
  reps: number | null
  volume: number | null
  time: number | null
}

export interface IExerciseReading {
  side?: TSide
  value: number | null
  partial: boolean
  setKeys: string[]
}

export interface IExercisePoint {
  id: string
  start: Date
  sets: IExerciseTrendSet[]
  maxWeight: IExerciseReading[]
  maxVolume: IExerciseReading[]
  totalVolume: IExerciseReading[]
  maxTime: IExerciseReading[]
  totalTime: IExerciseReading[]
}

const measured = (value?: number | null) => (typeof value === 'number' && Number.isFinite(value) ? value : null)

const measureSet = (slotId: string, set: ISetProps, mode: TTrackingMode, rate?: number | null): IExerciseTrendSet => {
  const weight = measured(reportWeight(set, rate))
  const reps = measured(set.reps)
  const volume = mode === TrackingModes.Reps && weight !== null && reps !== null ? measured(weight * reps) : null
  const time = mode === TrackingModes.Time ? (getCompletedSetSeconds(set) ?? null) : null
  return {
    ...(set.bodyLoad && { bodyLoad: set.bodyLoad }),
    id: set.id,
    slotId,
    key: JSON.stringify([slotId, set.id]),
    side: set.side,
    weight,
    reps,
    volume,
    time,
  }
}

type TQuantity = 'weight' | 'volume' | 'time'

const summarize = (sets: IExerciseTrendSet[], side: TSide | undefined, key: TQuantity, total = false): IExerciseReading => {
  const readings = sets.flatMap((set) => {
    const value = set[key]
    return value === null ? [] : [{ key: set.key, value }]
  })

  const value = total ? readings.reduce((sum, item) => sum + item.value, 0) : readings.reduce((best, item) => Math.max(best, item.value), -Infinity)
  if (!readings.length || !Number.isFinite(value)) return { side, value: null, partial: false, setKeys: [] }

  const contributors = total ? readings : readings.filter((item) => item.value === value)
  const partial = sets.some((set) => set[key] === null && (total || (key !== 'time' && !!set.bodyLoad)))

  return { side, value, partial, setKeys: contributors.map((item) => item.key) }
}

export const getExerciseTrends = (
  sessions: ISessionProps[],
  title: string,
  mode: TTrackingMode = TrackingModes.Reps,
  range?: IRange,
  rate?: number | null,
): IExercisePoint[] =>
  selectSessions(sessions, range)
    .flatMap((session) => sessionPoint(session, title, mode, rate))
    .sort((a, b) => a.start.getTime() - b.start.getTime() || a.id.localeCompare(b.id))

const sessionPoint = (session: ISessionProps, title: string, mode: TTrackingMode, rate?: number | null): IExercisePoint[] => {
  const [start] = getSessionInterval(session)
  if (!start) return []

  const sets = (session.exercises ?? [])
    .filter((exercise) => exercise.title === title)
    .flatMap((exercise) => (exercise.sets ?? []).filter((set) => !set.planned).map((set) => measureSet(exercise.id, set, mode, rate)))
  if (!sets.length) return []

  const sides = sets.some((set) => set.side) ? [Sides.Left, Sides.Right] : [undefined]
  const lifts = sets.filter((set) => countsForMaxWeight(set.reps, mode))
  const readings = (key: TQuantity, total = false) => readingsBySide(key === 'weight' ? lifts : sets, sides, key, total)

  return [
    {
      id: session.id,
      start,
      sets,
      maxWeight: readings('weight'),
      maxVolume: readings('volume'),
      totalVolume: readings('volume', true),
      maxTime: readings('time'),
      totalTime: readings('time', true),
    },
  ]
}

const readingsBySide = (sets: IExerciseTrendSet[], sides: (TSide | undefined)[], key: TQuantity, total: boolean) =>
  sides.map((side) =>
    summarize(
      sets.filter((set) => !set.side || set.side === side),
      side,
      key,
      total,
    ),
  )
