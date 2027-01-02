import type { IMuscleSummary } from '@/app/progress/muscles/muscle-summary'
import { countDates, midnight, selectSessions } from '@/app/progress/period/period'
import type { IRange } from '@/app/progress/period/period'
import { getReport } from '@/app/progress/report/workload'
import type { TMuscle } from '@/shared/constants'
import { groupBy } from '@/shared/group-by'
import { getSessionInterval } from '@/shared/helpers'
import type { TMovements } from '@/shared/movements'
import type { ISessionProps } from '@/shared/types'

type TWork = IMuscleSummary['total']

interface ISessionWork extends TWork {
  id: string
  start: Date
  title?: ISessionProps['title']
}

export interface IMuscleBucket extends IRange {
  id: string
  partial: boolean
  total: TWork
  sessions: ISessionWork[]
}

const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth()

// Undefined range means All time. Index gaps lazily, even across centuries.
export const getMuscleTrends = (sessions: ISessionProps[], exerciseData: TMovements, muscle: TMuscle, range?: IRange) => {
  const days = range ? countDates(range) : Infinity
  if (days === 7 || days <= 0) return
  const unit: 'day' | 'week' | 'month' = days < 7 ? 'day' : days <= 90 ? 'week' : 'month'
  const selected = selectSessions(sessions, range).map((session) => ({ session, start: getSessionInterval(session)[0]! }))
  if (!selected.length && !range) return

  const from = range?.from ?? midnight(new Date(selected.reduce((min, { start }) => Math.min(min, +start), Infinity)))
  const until = range?.until ?? midnight(new Date(selected.reduce((max, { start }) => Math.max(max, +start), -Infinity)), 1)
  const first = unit === 'week' ? midnight(from, -((from.getDay() + 6) % 7)) : from
  const stride = unit === 'week' ? 7 : 1
  const boundary = (index: number) =>
    unit === 'month' ? new Date(first.getFullYear(), first.getMonth() + index, 1) : midnight(first, stride * index)
  const indexOf = (date: Date) =>
    unit === 'month' ? monthIndex(date) - monthIndex(first) : Math.floor(countDates({ from: first, until: date }) / stride)

  const work = selected.flatMap(({ session, start }) => sessionWork(session, start, exerciseData, muscle))
  const groups = groupBy(
    work.sort((a, b) => +a.start - +b.start),
    (row) => indexOf(row.start),
  )
  const length = indexOf(midnight(until, -1)) + 1

  const at = (index: number): IMuscleBucket | undefined => {
    if (!Number.isInteger(index) || index < 0 || index >= length) return

    const start = boundary(index)
    const end = boundary(index + 1)
    const contributors = groups.get(index) ?? []

    return {
      id: unit + ':' + start.getTime(),
      from: start < from ? from : start,
      until: end > until ? until : end,
      partial: start < from || end > until,
      total: totalWork(contributors),
      sessions: contributors,
    }
  }
  // A gap spanning centuries should not create thousands of empty SVG bars.
  const exportBuckets = (selected: number) => {
    if (length <= 512) return Array.from({ length }, (_, i) => at(i)!)
    const indices = new Set([0, ...groups.keys(), selected, length - 1])
    return Array.from(indices)
      .sort((a, b) => a - b)
      .map((i) => at(i)!)
  }
  return { unit, length, at, exportBuckets, hasHistory: groups.size > 0 }
}

const sessionWork = (session: ISessionProps, start: Date, data: TMovements, muscle: TMuscle): ISessionWork[] => {
  const row = getReport([session], data).muscles.find((item) => item.muscle === muscle)
  if (!row) return []

  const { sets, volume, tension, exposure } = row
  return [{ id: session.id, title: session.title, start, sets, volume, tension, exposure }]
}

const totalWork = (contributors: ISessionWork[]): TWork => {
  if (!contributors.length) return { sets: 0, volume: [0, 0], tension: [0, 0], exposure: [0, 0] }

  return {
    sets: contributors.reduce((count, work) => count + work.sets, 0),
    volume: [sumSide(contributors, 'volume', 0), sumSide(contributors, 'volume', 1)],
    exposure: [sumSide(contributors, 'exposure', 0), sumSide(contributors, 'exposure', 1)],
    tension: [sumSide(contributors, 'tension', 0), sumSide(contributors, 'tension', 1)],
  }
}

const sumSide = (contributors: ISessionWork[], metric: 'volume' | 'tension' | 'exposure', side: 0 | 1) => {
  const values = contributors.map((row) => row[metric][side]).filter((value) => value !== null)
  return values.length ? values.reduce((total, value) => total + value, 0) : null
}
