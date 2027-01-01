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
  const result: IExerciseReading = { side, value: null, partial: false, setKeys: [] }
  sets.forEach((set) => {
    const value = set[key]
    if (value === null) {
      if (total || (key !== 'time' && set.bodyLoad)) result.partial = true
      return
    }
    if (total) {
      result.value = (result.value ?? 0) + value
      result.setKeys.push(set.key)
    } else if (result.value === null || value > result.value) {
      result.value = value
      result.setKeys = [set.key]
    } else if (value === result.value) result.setKeys.push(set.key)
  })
  if (measured(result.value) === null) return { side, value: null, partial: false, setKeys: [] }
  return result
}

export const getExerciseTrends = (
  sessions: ISessionProps[],
  title: string,
  mode: TTrackingMode = TrackingModes.Reps,
  range?: IRange,
  rate?: number | null,
): IExercisePoint[] =>
  selectSessions(sessions, range)
    .flatMap((session) => {
      const [start] = getSessionInterval(session)
      const sets = session.exercises?.flatMap((slot) =>
        slot.title === title ? (slot.sets?.filter((set) => !set.planned).map((set) => measureSet(slot.id, set, mode, rate)) ?? []) : [],
      )
      if (!start || !sets?.length) return []
      const sides = sets.some((set) => set.side) ? [Sides.Left, Sides.Right] : [undefined]
      const readings = (key: TQuantity, total = false) => {
        const candidates = key === 'weight' ? sets.filter((set) => countsForMaxWeight(set.reps, mode)) : sets
        return sides.map((side) =>
          summarize(
            candidates.filter((set) => !set.side || set.side === side),
            side,
            key,
            total,
          ),
        )
      }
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
