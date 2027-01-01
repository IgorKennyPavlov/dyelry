import { completed, groupKey, inPeriod, loadExposure, occurrence, sum, timing, volume, type TLift } from './evidence'
import { calendarDay, type IRange } from '../period/period'

import { groupBy } from '@/shared/group-by'

export type TRecordKind = 'single' | 'volume' | 'exposure' | 'total' | 'three' | 'ten' | 'holds'
export interface IAttempt {
  kind: TRecordKind
  value: number
  sets: TLift[]
}

export interface IRecord extends IAttempt {
  ties: IAttempt[]
  prior?: IAttempt
}

const attempt = (kind: TRecordKind, sets: TLift[], value?: number): IAttempt[] => (value !== undefined && value > 0 ? [{ kind, sets, value }] : [])

const individual = (lift: TLift) => {
  if (!completed(lift)) return []
  return [
    ...(!lift.timed && lift.amount === 1 ? attempt('single', [lift], lift.kg) : []),
    ...attempt('volume', [lift], volume(lift)),
    ...attempt('exposure', [lift], loadExposure(lift)),
  ]
}

const consecutive = (sets: TLift[]) => sets.every((lift, i) => completed(lift) && lift.position === sets[0].position + i)
const totalVolume = (sets: TLift[]) => sum(sets.map((s) => volume(s) ?? 0))

const bestThree = (sets: TLift[]) =>
  sets.slice(2).flatMap((_, i) => {
    const block = sets.slice(i, i + 3)
    return consecutive(block) ? attempt('three', block, totalVolume(block)) : []
  })

const tenMinutes = (sets: TLift[]) =>
  sets.slice(1).flatMap((_, i) => {
    const tail = sets.slice(i)
    const stop = tail.findIndex(
      (lift, j) =>
        !completed(lift) ||
        lift.position !== tail[0].position + j ||
        lift.grouped ||
        lift.interrupted ||
        lift.seconds === undefined ||
        (j > 0 && lift.start! < tail[j - 1].end!) ||
        lift.end! - tail[0].start! > 600000,
    )
    const block = stop === -1 ? tail : tail.slice(0, stop)

    return block.length >= 2 ? attempt('ten', block, totalVolume(block)) : []
  })

const exerciseRecords = (sets: TLift[]) => {
  if (sets.length < 2) return []
  if (sets[0].timed) {
    const exposures = sets.map(loadExposure)
    if (exposures.includes(undefined) || !sets.every(completed)) return []
    return attempt('holds', sets, sum(exposures.map((n) => n!)))
  }

  const complete = sets.filter(completed).length >= 2 && sets.every((s) => s.amount === 0 || volume(s) !== undefined)
  return [...(complete ? attempt('total', sets, totalVolume(sets)) : []), ...bestThree(sets), ...tenMinutes(sets)]
}

export const rate = (attempt: IAttempt) => {
  if (attempt.kind !== 'total' || !consecutive(attempt.sets)) return
  const elapsed = timing(attempt.sets)?.elapsed
  return elapsed ? (attempt.value * 60) / elapsed : undefined
}

const date = (result: IAttempt) => result.sets[0].day
const recordChain = (attempts: IAttempt[]) => {
  const days = Array.from(groupBy(attempts, date).entries()).sort(([a], [b]) => a - b)
  const chain: IRecord[] = []

  days.forEach(([, day]) => {
    const best = day.reduce((a, b) => (a.value >= b.value ? a : b))
    const prior = chain.at(-1)
    if (prior && best.value < prior.value) return

    const equal = day.filter((row) => row.value === best.value)
    if (prior?.value === best.value) {
      prior.ties.push(...equal)
      return
    }

    chain.push({ ...best, ties: equal.slice(1), prior: prior && { kind: prior.kind, sets: prior.sets, value: prior.value } })
  })
  return chain
}

const groupRecords = (sets: TLift[], range?: IRange) => {
  const exercises = Array.from(groupBy(sets, occurrence).values())
  const candidates = [...sets.flatMap(individual), ...exercises.flatMap(exerciseRecords)]

  return Array.from(groupBy(candidates, (a) => a.kind).values()).flatMap((rows) => {
    const chain = recordChain(rows)
    if (!range) return chain.slice(-1)
    return chain.filter((row) => inPeriod(date(row), range))
  })
}

export const hall = (sets: TLift[], range?: IRange) => {
  const eligible = sets.filter((s) => !range || s.day < calendarDay(range.until))
  return Array.from(groupBy(eligible, groupKey).values())
    .flatMap((group) => groupRecords(group, range))
    .sort((a, b) => a.sets[0].movement.localeCompare(b.sets[0].movement) || date(b) - date(a))
}
