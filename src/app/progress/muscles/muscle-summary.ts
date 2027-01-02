import { countDates } from '../period/period'
import type { IRange } from '../period/period'
import type { getReport, TSideTotals } from '../report/workload'

import { MusclesReadable } from '@/shared/constants'
import type { TMuscle } from '@/shared/constants'

interface IWork {
  sets: number
  volume: TSideTotals
  tension: TSideTotals
  exposure: TSideTotals
}

export interface IMuscleSummary {
  total: IWork
  weekly?: IWork
}

export const summarizeMuscles = (report: ReturnType<typeof getReport>, range: IRange | undefined) => {
  const days = range ? countDates(range) : 0
  const average = (value: number | null) => (value === null ? null : (value * 7) / days)
  const weeklySides = ([left, right]: TSideTotals): TSideTotals => [average(left), average(right)]
  const recorded = new Map(report.muscles.map((row) => [row.muscle, row]))

  const summaryFor = (muscle: TMuscle): IMuscleSummary => {
    const row = recorded.get(muscle)
    const total: IWork = row
      ? { sets: row.sets, volume: [...row.volume], tension: [...row.tension], exposure: [...row.exposure] }
      : { sets: 0, volume: [0, 0], tension: [0, 0], exposure: [0, 0] }
    if (days <= 7) return { total }

    const weekly = {
      sets: (total.sets * 7) / days,
      volume: weeklySides(total.volume),
      tension: weeklySides(total.tension),
      exposure: weeklySides(total.exposure),
    }
    return { total, weekly }
  }

  return new Map(Array.from(MusclesReadable.keys(), (muscle) => [muscle, summaryFor(muscle)]))
}
