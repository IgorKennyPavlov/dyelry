import { z } from 'zod'

import { sum, tension, volume, type TLift } from './evidence'

import { groupBy } from '@/shared/group-by'

export const rules = {
  version: 1,
  calfRate: 0.15,
  tensionRate: 10,
  match: 2500,
  initial: 50000,
  increment: 2500,
  bonusCap: 0.2,
  bonusDivisor: 1000,
} as const

export const daySchema = z.object({
  day: z.int(),
  base: z.number().nonnegative(),
  match: z.number().nonnegative(),
  movements: z.array(z.object({ name: z.string(), credits: z.record(z.string(), z.number().nonnegative()) })),
  credits: z.record(z.string(), z.number().nonnegative()),
})
export type TDay = z.infer<typeof daySchema>

interface IShare {
  muscle: string
  value: number
}
export const shares = (lift: TLift): IShare[] => {
  const entries = Object.entries(lift.distribution).flatMap(([muscle, n]) => (n && n > 0 ? [{ muscle, n }] : []))
  const total = sum(entries.map(({ n }) => n))
  const raw = volume(lift) ?? 0
  const time = (tension(lift) ?? 0) * rules.tensionRate
  if (!total) return [{ muscle: 'unassigned', value: raw + time }]

  const bonus = 1 + Math.min(rules.bonusCap, Math.max(0, total - 100) / rules.bonusDivisor)
  return entries.map(({ muscle, n }) => {
    const coefficient = muscle === 'Calves' ? rules.calfRate : 1
    return { muscle, value: (raw * coefficient * bonus + time) * (n / total) }
  })
}

const totals = (parts: IShare[]) =>
  Array.from(
    groupBy(parts, (p) => p.muscle),
    ([muscle, values]) => ({ muscle, value: sum(values.map((p) => p.value)) }),
  )

export const dailyCredit = (day: number, lifts: TLift[]): TDay => {
  const allocations = Array.from(
    groupBy(lifts, (s) => s.movement),
    ([name, sets]) => ({ name, parts: totals(sets.flatMap(shares)) }),
  )
  const parts = totals(allocations.flatMap((a) => a.parts))
  const base = sum(parts.map((p) => p.value))
  const match = Math.min(base, rules.match)
  const multiplier = base ? 1 + match / base : 1
  const matched = (amounts: IShare[]) => Object.fromEntries(amounts.map(({ muscle, value }) => [muscle, value * multiplier]))
  const credits = matched(parts)
  const movements = allocations.map(({ name, parts }) => ({ name, credits: matched(parts) }))

  return { day, base, match, credits, movements }
}

export const creditsFor = (days: Pick<TDay, 'credits'>[]) =>
  totals(days.flatMap((day) => Object.entries(day.credits).map(([muscle, value]) => ({ muscle, value })))).sort((a, b) => b.value - a.value)
export const earned = (days: TDay[]) => sum(days.map((d) => d.base + d.match))

export const levelFor = (xp: number) => {
  const { initial, increment } = rules
  // Invert the arithmetic series of level costs.
  const offset = initial / increment - 0.5
  const completed = Math.floor(Math.sqrt(offset ** 2 + (2 * xp) / increment) - offset)
  const cost = initial + completed * increment
  const progress = xp - completed * (initial + ((completed - 1) * increment) / 2)

  return { level: completed + 1, progress, cost, remaining: cost - progress }
}
