import { completed, groupKey, occurrence, timing, type TLift } from './evidence'

import { Feels } from '@/shared/constants'
import { groupBy } from '@/shared/group-by'

export const load = (s: TLift) => Number(s.kg!.toFixed(6))
export const amount = (s: TLift) => (s.timed ? Math.floor(s.amount!) : s.amount!)
const difficulty = (s: TLift) => Object.values(Feels).indexOf(s.effort!)

const comparable = (sets: TLift[]) =>
  sets.every((s) => completed(s) && s.effort && groupKey(s) === groupKey(sets[0]) && occurrence(s) === occurrence(sets[0]))

export const compareVisits = (before: TLift[], after: TLift[]) => {
  if (!before.length || before.length !== after.length || !comparable(before) || !comparable(after)) return
  if (groupKey(before[0]) !== groupKey(after[0]) || before[0].day >= after[0].day) return

  const first = timing(before)
  const last = timing(after)
  if (!first || !last) return

  const rest = last.rest - first.rest
  const changes = after.map((s, i) => ({
    kg: load(s) - load(before[i]),
    amount: amount(s) - amount(before[i]),
    effort: difficulty(s) - difficulty(before[i]),
  }))
  const same = changes.every((c) => !c.kg && !c.amount)
  const harder = changes.some((c) => c.effort > 0)
  const easier = changes.some((c) => c.effort < 0)
  const density = same && rest <= -10 && !harder
  const persistence = !after[0].timed && !same && !changes[0].amount && rest <= 0 && !harder && changes.every((c) => !c.kg && c.amount >= 0)
  if (same && !density && !(rest >= 10 && !easier)) return

  const more = changes.every((c) => c.kg >= 0 && c.amount >= 0) && !harder && rest <= 0
  const less = changes.every((c) => c.kg <= 0 && c.amount <= 0) && !easier && rest >= 0
  const change = same ? (density ? 'shorter' : 'longer') : more ? 'more' : less ? 'less' : 'trade'
  return { change, before, after, rest, density, persistence }
}

export const byDay = (sets: TLift[]) => Array.from(groupBy(sets, (s) => s.day).values()).sort((a, b) => a[0].day - b[0].day)

export const headline = (sets: TLift[]) => {
  const changes = Array.from(groupBy(sets, (s) => s.movement).values()).flatMap((group) => {
    const dates = byDay(group)
    const latest = dates.at(-1)
    const prior = dates.at(-2)
    if (!latest || !prior) return []
    const result = compareVisits(prior, latest)
    return result ? [result] : []
  })

  return changes.sort((a, b) => b.after[0].day - a.after[0].day).at(0)
}
