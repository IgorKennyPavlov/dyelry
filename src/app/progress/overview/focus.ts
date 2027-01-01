import type { TLift } from './evidence'
import { creditsFor, type TDay } from './experience'
import { matches } from '../report/rank-results'

import type { TMuscle } from '@/shared/constants'

export interface IFocus {
  muscle?: TMuscle
  query: string
}

export const includesLift = (lift: TLift, { muscle, query }: IFocus) =>
  matches(lift.movement, query) && (!muscle || lift.distribution[muscle] !== undefined)

export const selectedDays = (days: TDay[], { muscle, query }: IFocus) => {
  if (!muscle && !query.trim()) return days

  return days.map((day) => {
    const movements = day.movements.filter((m) => matches(m.name, query))
    const credits = Object.fromEntries(
      creditsFor(movements)
        .filter((row) => !muscle || row.muscle === muscle)
        .map((row) => [row.muscle, row.value]),
    )
    return { ...day, credits, movements }
  })
}
