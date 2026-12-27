import { selectSessions } from './period'
import type { IRange } from './period'

import { Sides, TrackingModes } from '@/global/constants'
import type { TSide, TTrackingMode } from '@/global/constants'
import { getCompletedSetSeconds, getSessionInterval } from '@/global/helpers'
import type { ISessionProps, ISetProps } from '@/global/types'

export interface IExerciseTrendSet {
  id: string
  side?: TSide
  weight: number | null
  reps: number | null
  volume: number | null
  time: number | null
}

export interface IExerciseReading {
  side?: TSide
  value: number | null
  partial: boolean
  setIds: string[]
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

const measured = (value?: number | null) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null)

const measureSet = (set: ISetProps, mode: TTrackingMode): IExerciseTrendSet => {
  const weight = measured(set.weight)
  const reps = measured(set.reps)
  const volume = mode === TrackingModes.Reps && weight !== null && reps !== null ? measured(weight * reps) : null
  const time = mode === TrackingModes.Time ? (getCompletedSetSeconds(set) ?? null) : null
  return { id: set.id, side: set.side, weight, reps, volume, time }
}

type TQuantity = 'weight' | 'volume' | 'time'

const summarize = (sets: IExerciseTrendSet[], side: TSide | undefined, key: TQuantity, total = false): IExerciseReading => {
  const result: IExerciseReading = { side, value: null, partial: false, setIds: [] }
  sets.forEach((set) => {
    const value = set[key]
    if (value === null) {
      if (total) result.partial = true
      return
    }
    if (total) {
      result.value = (result.value ?? 0) + value
      result.setIds.push(set.id)
    } else if (result.value === null || value > result.value) {
      result.value = value
      result.setIds = [set.id]
    } else if (value === result.value) result.setIds.push(set.id)
  })
  if (result.value === null) result.partial = false
  return result
}

export const getExerciseTrends = (
  sessions: ISessionProps[],
  title: string,
  mode: TTrackingMode = TrackingModes.Reps,
  range?: IRange,
): IExercisePoint[] =>
  selectSessions(sessions, range)
    .flatMap((session) => {
      const [start] = getSessionInterval(session)
      const sets = session.exercises?.flatMap((slot) =>
        slot.title === title ? (slot.sets?.filter((set) => !set.planned).map((set) => measureSet(set, mode)) ?? []) : [],
      )
      if (!start || !sets?.length) return []
      const sides = sets.some((set) => set.side) ? [Sides.Left, Sides.Right] : [undefined]
      const readings = (key: TQuantity, total = false) =>
        sides.map((side) =>
          summarize(
            sets.filter((set) => !set.side || set.side === side),
            side,
            key,
            total,
          ),
        )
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
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime() || a.id.localeCompare(b.id))
