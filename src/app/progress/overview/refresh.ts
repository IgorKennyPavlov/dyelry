import { z } from 'zod'

import { evidence, type TLift } from './evidence'
import { dailyCredit, daySchema, rules } from './experience'
import { medalSchema, movementMedals, recentGroups } from './medals'

import { groupBy } from '@/shared/group-by'
import type { TMovements } from '@/shared/movements'
import type { ISessionProps } from '@/shared/types'
import type { TSettings } from '@/store/app-settings'

export const snapshotSchema = z.object({
  version: z.literal(rules.version),
  checked: z.int(),
  days: z.array(daySchema),
  medals: z.array(medalSchema),
})
export type TSnapshot = z.infer<typeof snapshotSchema>

const month = (day: number) => new Date(day * 86400000).toISOString().slice(0, 7)
// 1970-01-01 was Thursday. Weeks start on Monday.
const week = (day: number) => Math.floor((day + 3) / 7)

export const due = (schedule: TSettings['refresh'], last: number | undefined, today: number) => {
  if (last === undefined || today <= last) return false
  if (schedule === 'monthly') return month(last) !== month(today)
  if (schedule === 'weekly') return week(last) !== week(today)
  return schedule === 'daily'
}

const batches = async <T, R>(rows: T[], size: number, read: (row: T) => R, valid: () => boolean) => {
  const result: R[] = []
  const next = async (start: number): Promise<R[]> => {
    await new Promise<void>((resolve) => setTimeout(resolve, 4))
    if (!valid()) throw Error('Stale progress check')

    result.push(...rows.slice(start, start + size).map(read))
    return start + size >= rows.length ? result : next(start + size)
  }
  return next(0)
}

export const calculate = async (sessions: ISessionProps[], data: TMovements, checked: number, valid: () => boolean) => {
  const parts = await batches(sessions, 12, (s) => evidence(s, data), valid)
  const lifts: TLift[] = parts.flat().filter((s) => s.day <= checked)

  const dates = Array.from(groupBy(lifts, (s) => s.day))
  const days = await batches(dates, 20, ([day, rows]) => dailyCredit(day, rows), valid)
  const awards = await batches(recentGroups(lifts, checked), 2, (group) => movementMedals(group, checked), valid)

  const medals = awards.flat().sort((a, b) => b.after[0].day - a.after[0].day)
  const snapshot = snapshotSchema.parse({ version: rules.version, checked, days, medals })
  return { snapshot, lifts }
}
