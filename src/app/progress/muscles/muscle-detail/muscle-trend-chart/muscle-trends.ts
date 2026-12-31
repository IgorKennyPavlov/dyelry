import type { IMuscleSummary } from '@/app/progress/muscles/muscle-summary'
import { countDates, midnight, selectSessions } from '@/app/progress/period/period'
import type { IRange } from '@/app/progress/period/period'
import { getReport } from '@/app/progress/report/workload'
import type { TMuscle } from '@/shared/constants'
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

const metrics = ['volume', 'tension'] as const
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
  const groups = new Map<number, ISessionWork[]>()
  selected.forEach(({ session, start }) => {
    const row = getReport([session], exerciseData).muscles.find((item) => item.muscle === muscle)
    if (!row) return
    const index = indexOf(start)
    const group = groups.get(index) ?? []
    const { sets, volume, tension } = row
    group.push({ id: session.id, title: session.title, start, sets, volume, tension })
    groups.set(index, group)
  })
  groups.forEach((group) => group.sort((a, b) => +a.start - +b.start))
  const length = indexOf(midnight(until, -1)) + 1
  const at = (index: number): IMuscleBucket | undefined => {
    if (!Number.isInteger(index) || index < 0 || index >= length) return
    const start = boundary(index)
    const end = boundary(index + 1)
    const contributors = groups.get(index) ?? []
    const total: TWork = { sets: 0, volume: [0, 0], tension: [0, 0] }
    if (contributors.length) {
      total.volume = [null, null]
      total.tension = [null, null]
      contributors.forEach((work) => {
        total.sets += work.sets
        metrics.forEach((metric) => {
          work[metric].forEach((value, side) => {
            if (value !== null) total[metric][side] = (total[metric][side] ?? 0) + value
          })
        })
      })
    }
    return {
      id: unit + ':' + start.getTime(),
      from: start < from ? from : start,
      until: end > until ? until : end,
      partial: start < from || end > until,
      total,
      sessions: contributors,
    }
  }
  return { unit, length, at, hasHistory: groups.size > 0 }
}
