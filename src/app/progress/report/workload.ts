import { getPeriodRange, selectSessions } from '../period/period'

import { reportWeight } from '@/shared/body-load'
import { MusclesReadable, Sides, TrackingModes } from '@/shared/constants'
import type { TMuscle, TSide } from '@/shared/constants'
import { getCompletedSetSeconds, getSessionInterval } from '@/shared/helpers'
import type { IExerciseDataProps, ISessionProps } from '@/shared/types'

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

export interface IContribution {
  id: string
  name: string
  sets: number
}
export interface IMovement extends IContribution {
  sessions: Map<string, IContribution>
  shares: Map<TMuscle, number | null>
}

export const getReport = (sessions: ISessionProps[], exerciseData: Record<string, IExerciseDataProps>, locale?: string) => {
  const totals = new Map<TMuscle, IWeeklyTotals>(
    [...MusclesReadable.keys()].map((muscle) => [muscle, { sets: 0, volume: [null, null], tension: [null, null], exposure: [null, null] }]),
  )

  const movements = new Map<string, IMovement>()
  const contributing = new Set<string>()
  let count = 0
  let covered = 0
  sessions.forEach((session) => {
    const name = [getSessionInterval(session)[0]?.toLocaleString(locale), session.title].filter(Boolean).join(' ')
    session.exercises?.forEach(({ title, sets }) => {
      const eligible = sets?.filter((set) => !set.planned)
      if (!eligible?.length) return
      count += eligible.length
      contributing.add(session.id)
      const movement: IMovement = movements.get(title) ?? { id: title, name: title, sets: 0, sessions: new Map(), shares: new Map() }
      movements.set(title, movement)
      movement.sets += eligible.length
      const previous = movement.sessions.get(session.id)
      movement.sessions.set(session.id, { id: session.id, name, sets: (previous?.sets ?? 0) + eligible.length })
      if (!Object.hasOwn(exerciseData, title)) return
      const { bodyWeightRate, loadingDistribution, trackingMode, tensionPercentage } = exerciseData[title]
      const tensionRate = tensionPercentage / 100

      MusclesReadable.forEach((_, muscle) => {
        const share = loadingDistribution[muscle]
        if (share !== undefined) movement.shares.set(muscle, share)
      })
      if (movement.shares.size) covered += eligible.length
      eligible.forEach((set) => {
        const seconds = getCompletedSetSeconds(set)
        const load = reportWeight(set, bodyWeightRate, true)
        const volume = (load ?? 0) * (set.reps ?? 0)

        movement.shares.forEach((share, muscle) => {
          const total = totals.get(muscle)
          if (!total) return

          const muscleShare = (share ?? 0) / 100
          total.sets += 1
          if (trackingMode !== TrackingModes.Time && (!set.bodyLoad || (load !== undefined && typeof set.reps === 'number')))
            addSideValue(total.volume, set.side, volume * muscleShare)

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
  return { muscles: stats, movements: [...movements.values()], sessions: contributing.size, count, covered }
}

export const getStats = (sessions: ISessionProps[], exerciseData: Record<string, IExerciseDataProps>) => {
  const { muscles } = getReport(sessions, exerciseData)
  return muscles.length ? muscles : undefined
}
