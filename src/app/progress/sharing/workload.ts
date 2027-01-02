import type { TFunction } from 'i18next'

import type { ISelection } from './report'
import type { IExercisePoint } from '../exercises/exercise-detail/exercise-trend-chart/exercise-trends'
import type { IMuscleBucket } from '../muscles/muscle-detail/muscle-trend-chart/muscle-trends'
import type { IMuscleSummary } from '../muscles/muscle-summary'
import { evidence, inPeriod, dateText } from '../overview/evidence'
import { calendarDay, type IRange } from '../period/period'
import type { TMetric } from '../report/metric'
import type { TSideTotals } from '../report/workload'

import { MusclesReadable, type TMuscle } from '@/shared/constants'
import type { TMovements } from '@/shared/movements'
import type { ISessionProps } from '@/shared/types'

interface ISource {
  periodSessions: ISessionProps[]
  exerciseData: TMovements
  range?: IRange
}

interface IMuscleRow {
  id: TMuscle
  summary: IMuscleSummary
}

interface IMovementRow {
  id: string
  sets: number
}

const unit = (metric: TMetric, t: TFunction) =>
  metric === 'sets'
    ? t('progress.sets')
    : t(metric === 'exposure' ? 'units.loadExposure' : metric === 'volume' ? 'units.repVolume' : 'units.seconds', { value: '' }).trim()

const muscleMethod =
  'One set per assigned muscle. Volume = effective kg x reps x assignment %. Tension = seconds x tension fraction x assignment %. Exposure = effective kg x tension. Bilateral work credits both sides. Null means unavailable.'

const recorded = (source: ISource) => source.periodSessions.flatMap((session) => evidence(session, source.exerciseData, true))

export const musclesReport = (source: ISource, metric: TMetric, rows: IMuscleRow[], t: TFunction): ISelection => {
  const sets = recorded(source)
  return {
    title: t('progress.groups'),
    subtitle: t('progress.' + metric),
    metric,
    scope: source.range,
    visual: 'map',
    load: metric === 'volume' || metric === 'exposure',
    time: metric === 'tension' || metric === 'exposure',
    rule: muscleMethod,
    rows: rows.map(({ id, summary }) => ({
      label: t(MusclesReadable.get(id)!),
      muscle: id,
      value: summary.total[metric],
      weeklyAverage: summary.weekly?.[metric],
      unit: unit(metric, t),
      lifts: sets.filter((s) => s.distribution[id] !== undefined),
    })),
  }
}

export const movementsReport = (source: ISource, rows: IMovementRow[], t: TFunction): ISelection => {
  const sets = recorded(source)
  return {
    title: t('progress.movements'),
    subtitle: t('progress.sets'),
    metric: 'sets',
    scope: source.range,
    load: false,
    rule: 'Count recorded sets by Movement, excluding plans.',
    rows: rows.map(({ id, sets: count }) => ({ label: id, value: count, unit: t('progress.sets'), lifts: sets.filter((s) => s.movement === id) })),
  }
}

export const muscleChart = (
  source: ISource,
  muscle: TMuscle,
  metric: TMetric,
  buckets: IMuscleBucket[],
  selected: IMuscleBucket,
  t: TFunction,
): ISelection => {
  const base = musclesReport({ ...source, periodSessions: [] }, metric, [], t)
  const sets = recorded(source).filter((lift) => lift.distribution[muscle] !== undefined)
  return {
    ...base,
    visual: 'chart',
    title: t(MusclesReadable.get(muscle)!),
    rows: buckets.map((bucket) => ({
      label: dateText(calendarDay(bucket.from)),
      value: bucket.total[metric],
      unit: unit(metric, t),
      muscle,
      partial: bucket.partial,
      selected: bucket.id === selected.id,
      lifts: sets.filter((s) => inPeriod(s.day, bucket)),
    })),
  }
}

type TMeasure = 'maxWeight' | 'maxVolume' | 'totalVolume' | 'maxTime' | 'totalTime'
export const exerciseChart = (
  source: ISource,
  title: string,
  measure: TMeasure,
  points: IExercisePoint[],
  index: number,
  t: TFunction,
): ISelection => {
  const timed = measure.endsWith('Time')
  const weight = measure === 'maxWeight'
  const sets = recorded(source).filter((s) => s.movement === title)
  return {
    title,
    subtitle: t('trend.' + measure),
    metric: measure,
    scope: source.range,
    visual: 'chart',
    load: !timed,
    time: timed,
    rule: 'Group by session and side. Include bilateral work on each side. Exclude zero reps for max weight. Volume = effective kg x reps. Time = measured seconds. Null means unavailable. Maxima retain ties.',
    rows: points.map((point, i) => {
      const readings = point[measure]
      const value = readings.length === 1 ? readings[0].value : ([readings[0].value, readings[1].value] as TSideTotals)
      return {
        label: dateText(calendarDay(point.start)),
        value,
        unit: weight ? t('game.kg') : unit(timed ? 'tension' : 'volume', t),
        selected: i === index,
        partial: readings.some((r) => r.partial),
        lifts: sets.filter((s) => s.session === point.id),
      }
    }),
  }
}
