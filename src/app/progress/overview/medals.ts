import { z } from 'zod'

import { amount, byDay, compareVisits, load } from './comparison'
import { completed, groupKey, liftSchema, type TLift } from './evidence'

import { groupBy } from '@/shared/group-by'

export const medalSchema = z.object({
  kind: z.enum(['strength', 'repetitions', 'endurance', 'consistency', 'density', 'persistence']),
  after: z.array(liftSchema).nonempty(),
  before: z.array(liftSchema).nonempty(),
})
export type TMedal = z.infer<typeof medalSchema>
export const identity = (m: TMedal) => JSON.stringify([m.after[0].movement, m.kind])

const best = (lifts: TLift[], value: (row: TLift) => number) => (lifts.length ? lifts.reduce((a, b) => (value(b) > value(a) ? b : a)) : undefined)

const personalBests = (lift: TLift, earlier: TLift[]): TMedal[] => {
  const after = [lift]
  const matches = earlier.filter((s) => amount(s) === amount(lift) && load(s) === load(lift))
  if (matches.length) {
    const days = byDay(matches)
    return days.length < 2 ? [] : [{ kind: 'consistency', before: days.slice(-2).map((rows) => rows[0]), after }]
  }

  const longest = best(
    earlier.filter((s) => load(s) === load(lift)),
    amount,
  )
  if (lift.timed) return longest ? [{ kind: 'endurance', before: [longest], after }] : []

  const maxWeight = best(earlier, load)!
  const maxReps = best(earlier, amount)!
  if (load(lift) > load(maxWeight) && amount(lift) > amount(maxReps)) {
    const before = [...new Set([maxWeight, maxReps])]
    return [
      { kind: 'strength', before, after },
      { kind: 'repetitions', before, after },
    ]
  }

  const heaviest = best(
    earlier.filter((s) => amount(s) === amount(lift)),
    load,
  )
  const awards: TMedal[] = []
  if (heaviest) awards.push({ kind: 'strength', before: [heaviest], after })
  if (longest) awards.push({ kind: 'repetitions', before: [longest], after })
  return awards
}

const singles = (today: TLift[], previous: TLift[]) => {
  const valid = (s: TLift) => completed(s) && amount(s) > 0 && load(s) > 0
  const earlier = previous.filter(valid)
  if (!earlier.length) return []
  const eligible = today.filter(valid)

  return eligible.flatMap((lift) => {
    const dominated = (s: TLift) => load(s) >= load(lift) && amount(s) >= amount(lift) && (load(s) > load(lift) || amount(s) > amount(lift))
    if (eligible.some(dominated) || earlier.some(dominated)) return []
    return personalBests(lift, earlier)
  })
}

const repeatedWork = (before: TLift[], after: TLift[]): TMedal[] => {
  const change = compareVisits(before, after)
  if (change?.density) return [{ kind: 'density', before, after }]
  if (change?.persistence) return [{ kind: 'persistence', before, after }]
  return []
}

export const recentGroups = (lifts: TLift[], today: number) =>
  Array.from(
    groupBy(
      lifts.filter((l) => l.day >= today - 59 && l.day <= today),
      (l) => l.movement,
    ).values(),
  )

export const movementMedals = (group: TLift[], today: number) => {
  const visits = byDay(group)
  const awards = visits.flatMap((visit, i) => {
    const date = visit[0].day
    if (date < today - 29 || !i) return []
    const window = visits.slice(0, i).filter((day) => day[0].day >= date - 30)
    if (!window.length) return []

    const history = groupBy(window.flat(), groupKey)
    const results = Array.from(groupBy(visit, groupKey), ([key, sets]) => singles(sets, history.get(key) ?? []))
    return [...results.flat(), ...repeatedWork(window.at(-1)!, visit)]
  })
  return Array.from(new Map(awards.map((m) => [identity(m), m])).values())
}

export const medalChanges = (before: TMedal[], after: TMedal[]) => {
  const absentFrom = (list: TMedal[]) => {
    const known = new Set(list.map(identity))
    return (m: TMedal) => !known.has(identity(m))
  }
  return { gained: after.filter(absentFrom(before)), lost: before.filter(absentFrom(after)) }
}
