import { getPeriodRange, selectSessions } from '../period/period'

import { reportWeight } from '@/shared/body-load'
import { MusclesReadable, Sides, TrackingModes } from '@/shared/constants'
import type { TMuscle } from '@/shared/constants'
import { groupBy } from '@/shared/group-by'
import { getCompletedSetSeconds, getSessionInterval } from '@/shared/helpers'
import { configuration, type TMovements } from '@/shared/movements'
import type { IExerciseDataProps, ISessionProps, ISetProps } from '@/shared/types'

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

export const getWeeklyStats = (sessions: ISessionProps[], exerciseData: TMovements, now = new Date()) =>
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

export const getReport = (sessions: ISessionProps[], exerciseData: TMovements, locale?: string) => {
  const recorded = sessions.flatMap((session) => recordedExercises(session, locale))
  const byTitle = groupBy(recorded, (exercise) => exercise.title)
  const summaries = new Map(Array.from(byTitle, ([title, exercises]) => [title, summarizeMovement(title, exercises, exerciseData)]))
  const movements = [...summaries.values()]
  const covered = movements.filter((movement) => movement.shares.size > 0)

  return {
    muscles: muscleTotals(recorded, summaries, exerciseData),
    movements,
    sessions: new Set(recorded.map(({ sessionID }) => sessionID)).size,
    count: countSets(recorded),
    covered: covered.reduce((total, movement) => total + movement.sets, 0),
  }
}

const recordedExercises = (session: ISessionProps, locale?: string) => {
  const name = [getSessionInterval(session)[0]?.toLocaleString(locale), session.title].filter(Boolean).join(' ')

  return (session.exercises ?? []).flatMap((exercise) => {
    const sets = exercise.sets?.filter((set) => !set.planned)
    return sets?.length ? [{ sessionID: session.id, name, title: exercise.title, sets }] : []
  })
}

type TRecordedExercise = ReturnType<typeof recordedExercises>[number]

const countSets = (exercises: TRecordedExercise[]) => exercises.reduce((total, exercise) => total + exercise.sets.length, 0)

const summarizeMovement = (title: string, exercises: TRecordedExercise[], data: TMovements): IMovement => {
  const bySession = groupBy(exercises, (exercise) => exercise.sessionID)
  const sessions = new Map(Array.from(bySession, ([id, rows]) => [id, { id, name: rows[rows.length - 1].name, sets: countSets(rows) }]))

  const distribution = configuration(data, title)?.loadingDistribution ?? {}
  const muscles = muscleNames.filter((muscle) => distribution[muscle] !== undefined)
  const shares = new Map(muscles.map((muscle) => [muscle, distribution[muscle] ?? null]))

  return { id: title, name: title, sets: countSets(exercises), sessions, shares }
}

const muscleNames = [...MusclesReadable.keys()]

const muscleTotals = (exercises: TRecordedExercise[], movements: Map<string, IMovement>, data: TMovements) => {
  const shares = exercises.flatMap((exercise) => muscleShares(exercise, movements, data))
  const byMuscle = groupBy(shares, (share) => share.muscle)

  return muscleNames
    .filter((muscle) => byMuscle.has(muscle))
    .map((muscle) => summarizeMuscle(muscle, byMuscle.get(muscle)!))
    .sort((a, b) => a.sets - b.sets)
}

const muscleShares = ({ title, sets }: TRecordedExercise, movements: Map<string, IMovement>, data: TMovements) => {
  const settings = configuration(data, title)
  const movement = movements.get(title)
  if (!settings || !movement?.shares.size) return []

  const measurements = sets.map((set) => measureSet(set, settings))
  return Array.from(movement.shares, ([muscle, share]) => ({ muscle, measurements, rate: (share ?? 0) / 100 }))
}

const measureSet = (set: ISetProps, settings: IExerciseDataProps) => {
  const seconds = getCompletedSetSeconds(set)
  const load = reportWeight(set, settings.bodyWeightRate)
  const hasVolume = settings.trackingMode !== TrackingModes.Time && (!set.bodyLoad || (load !== undefined && typeof set.reps === 'number'))

  return {
    side: set.side,
    load,
    volume: hasVolume ? (load ?? 0) * (set.reps ?? 0) : null,
    tension: seconds === undefined ? null : seconds * (settings.tensionPercentage / 100),
  }
}

type TMeasuredSet = ReturnType<typeof measureSet>

interface IMuscleShare {
  measurements: TMeasuredSet[]
  rate: number
}

const summarizeMuscle = (muscle: TMuscle, contributions: IMuscleShare[]): IWeeklyMuscleStats => {
  const totals: IWeeklyMuscleStats = { muscle, sets: 0, volume: [null, null], tension: [null, null], exposure: [null, null] }

  contributions.forEach((contribution) => addExercise(totals, contribution))

  return totals
}

const addExercise = (totals: IWeeklyTotals, { measurements, rate }: IMuscleShare) => {
  measurements.forEach((set) => addMeasurement(totals, set, rate))
}

const addMeasurement = (totals: IWeeklyTotals, set: TMeasuredSet, rate: number) => {
  totals.sets += 1
  if (set.volume !== null) addToSides(totals.volume, set.side, set.volume * rate)
  if (set.tension === null) return

  const tension = set.tension * rate
  addToSides(totals.tension, set.side, tension)
  if (set.load !== undefined) addToSides(totals.exposure, set.side, tension * set.load)
}

const addToSides = (totals: TSideTotals, side: ISetProps['side'], value: number) => {
  if (side !== Sides.Right) totals[0] = (totals[0] ?? 0) + value
  if (side !== Sides.Left) totals[1] = (totals[1] ?? 0) + value
}

export const getStats = (sessions: ISessionProps[], exerciseData: TMovements) => {
  const { muscles } = getReport(sessions, exerciseData)
  return muscles.length ? muscles : undefined
}
