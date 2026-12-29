import { countDates } from '../period/period'
import type { IRange } from '../period/period'
import type { getReport, TSideTotals } from '../report/workload'

import { MusclesReadable } from '@/shared/constants'
import type { TMuscle } from '@/shared/constants'

interface IWork {
  sets: number
  volume: TSideTotals
  tension: TSideTotals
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
  const summaries = new Map<TMuscle, IMuscleSummary>()

  MusclesReadable.forEach((_, muscle) => {
    const row = recorded.get(muscle)
    const total: IWork = row ? { sets: row.sets, volume: [...row.volume], tension: [...row.tension] } : { sets: 0, volume: [0, 0], tension: [0, 0] }
    const summary: IMuscleSummary = { total }
    if (days > 7) {
      summary.weekly = { sets: (total.sets * 7) / days, volume: weeklySides(total.volume), tension: weeklySides(total.tension) }
    }
    summaries.set(muscle, summary)
  })
  return summaries
}
