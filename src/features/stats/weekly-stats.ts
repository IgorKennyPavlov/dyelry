import { getPeriodRange, selectSessions } from './period'

import { MusclesReadable, Sides, TrackingModes } from '@/global/constants'
import type { TMuscle, TSide } from '@/global/constants'
import { getCompletedSetSeconds } from '@/global/helpers'
import type { IExerciseDataProps, ISessionProps } from '@/global/types'

export type TSideTotals = [left: number | null, right: number | null]

interface IWeeklyTotals {
  sets: number
  volume: TSideTotals
  tension: TSideTotals
  exposure: TSideTotals
}

export interface IWeeklyMuscleStats extends IWeeklyTotals {
  muscle: TMuscle
}

const addSideValue = (totals: TSideTotals, side: TSide | undefined, value: number) => {
  if (side !== Sides.Right) totals[0] = (totals[0] ?? 0) + value
  if (side !== Sides.Left) totals[1] = (totals[1] ?? 0) + value
}

export const getWeeklyStats = (sessions: ISessionProps[], exerciseData: Record<string, IExerciseDataProps>, now = new Date()) =>
  getStats(selectSessions(sessions, getPeriodRange(7, now)), exerciseData)

export const getStats = (sessions: ISessionProps[], exerciseData: Record<string, IExerciseDataProps>) => {
  const totals = new Map<TMuscle, IWeeklyTotals>(
    [...MusclesReadable.keys()].map((muscle) => [muscle, { sets: 0, volume: [null, null], tension: [null, null], exposure: [null, null] }]),
  )

  sessions.forEach((session) => {
    session.exercises?.forEach(({ title, sets }) => {
      if (!Object.hasOwn(exerciseData, title)) return
      const { bodyWeightRate, loadingDistribution, trackingMode, tensionPercentage } = exerciseData[title]
      const rate = (bodyWeightRate ?? 100) / 100
      const tensionRate = tensionPercentage / 100

      sets?.forEach((set) => {
        if (set.planned) return
        const seconds = getCompletedSetSeconds(set)
        const load = set.weight === null || set.weight === undefined ? undefined : set.weight * rate
        const volume = (load ?? 0) * (set.reps ?? 0)

        totals.forEach((total, muscle) => {
          const share = loadingDistribution[muscle]
          if (share === undefined) return

          const muscleShare = (share ?? 0) / 100
          total.sets += 1
          if (trackingMode !== TrackingModes.Time) addSideValue(total.volume, set.side, volume * muscleShare)

          if (seconds === undefined) return
          const tension = seconds * tensionRate * muscleShare
          addSideValue(total.tension, set.side, tension)
          if (load !== undefined) addSideValue(total.exposure, set.side, tension * load)
        })
      })
    })
  })

  const stats: IWeeklyMuscleStats[] = [...totals]
    .filter(([, total]) => total.sets > 0)
    .map(([muscle, total]) => ({ muscle, ...total }))
    .sort((a, b) => a.sets - b.sets)
  return stats.length ? stats : undefined
}
