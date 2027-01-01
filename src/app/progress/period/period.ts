import { getSessionInterval } from '@/shared/helpers'
import type { ISessionProps } from '@/shared/types'

export interface IRange {
  from: Date
  until: Date
}

export type TPeriod = 7 | 30 | 90 | 'all' | IRange

export const midnight = (date: Date, offset = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)

export const getPeriodRange = (period: TPeriod, today: Date) => {
  if (period === 'all') return undefined
  if (typeof period === 'number') return { from: midnight(today, 1 - period), until: midnight(today, 1) }
  return period
}

export const customRange = (start: Date, end: Date, today: Date) => {
  const from = midnight(start)
  const until = midnight(end, 1)
  if (from < until && until <= midnight(today, 1)) return { from, until }
}

export const calendarDay = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000

export const isComparisonPeriod = (range?: IRange) => !!range && countDates(range) === 7

export const countDates = ({ from, until }: IRange) => calendarDay(until) - calendarDay(from)

export const shiftRange = ({ from, until }: IRange, direction: -1 | 1) => {
  const offset = direction * countDates({ from, until })
  return { from: midnight(from, offset), until: midnight(until, offset) }
}

export const selectSessions = (sessions: ISessionProps[], range?: IRange) =>
  sessions.filter((session) => {
    const [start] = getSessionInterval(session)
    return start && Number.isFinite(start.valueOf()) && (!range || (start >= range.from && start < range.until))
  })
