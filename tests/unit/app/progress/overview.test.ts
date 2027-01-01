import { test, expect } from 'bun:test'

import { headline, compareVisits } from '@/app/progress/overview/comparison'
import { evidence, type TLift } from '@/app/progress/overview/evidence'
import { creditsFor, dailyCredit, earned, levelFor } from '@/app/progress/overview/experience'
import { medalChanges, movementMedals, recentGroups } from '@/app/progress/overview/medals'
import { hall } from '@/app/progress/overview/records'
import { calculate, due } from '@/app/progress/overview/refresh'
import { calendarDay } from '@/app/progress/period/period'

const set = (day: number, options: Partial<TLift> = {}): TLift => ({
  day,
  session: 's' + day,
  exercise: 'e',
  movement: 'Bench',
  set: 'a',
  position: 0,
  effort: 'Ok',
  kg: 100,
  amount: 8,
  seconds: 30,
  start: 0,
  end: 30000,
  fraction: 0.75,
  body: false,
  timed: false,
  distribution: {},
  grouped: false,
  interrupted: false,
  ...options,
})

const visit = (day: number, reps = [8, 8, 8], gap = 120) =>
  reps.map((amount, position) => {
    const start = position * (30 + gap) * 1000
    return set(day, { amount, position, set: String(position), start, end: start + 30000 })
  })

const medals = (lifts: TLift[], today: number) => recentGroups(lifts, today).flatMap((group) => movementMedals(group, today))
const kinds = (lifts: TLift[], today = 10) => medals(lifts, today).map((m) => m.kind)

test('daily credit shares one match across sessions and carries fractional XP through levels', () => {
  const first = set(1, { kg: 150, amount: 10, seconds: undefined })
  const second = { ...first, session: 'other' }
  expect(earned([dailyCredit(1, [first, second])])).toBe(5500)
  expect(earned([dailyCredit(1, [first]), dailyCredit(2, [second])])).toBe(6000)
  expect(levelFor(49999.99).level).toBe(1)
  expect(levelFor(50000).level).toBe(2)
  expect(levelFor(102500).level).toBe(3)
  expect(levelFor(103000)).toEqual({ level: 3, cost: 55000, progress: 500, remaining: 54500 })
})

test('calves affect volume only and assignments split credit without duplicating the match', () => {
  const credit = dailyCredit(1, [set(1, { distribution: { Calves: 100 } })])
  expect(credit.base).toBe(120 + 225)
  expect(credit.credits.Calves).toBe(690)
  const parts = dailyCredit(2, [
    set(2, { distribution: { Bis: 100, Tris: 50 } }),
    set(2, { distribution: { Pecs: 200, Bis: 200 } }),
    set(2, { amount: 0 }),
  ])
  expect(parts.base).toBe(800 * 1.05 + 800 * 1.2 + 675)
  expect(creditsFor([parts]).reduce((n, p) => n + p.value, 0)).toBeCloseTo(earned([parts]))
  expect(parts.credits.unassigned).toBeCloseTo(225 * (1 + parts.match / parts.base))
  expect(dailyCredit(2, [set(2, { distribution: { Bis: 10 } })]).credits.Bis).toBe(2050)
})

test('partial results, timed holds, missed attempts and failed reps remain distinct', () => {
  expect(dailyCredit(1, [set(1, { kg: undefined })]).base).toBe(225)
  expect(dailyCredit(1, [set(1, { fraction: undefined })]).base).toBe(800)
  expect(dailyCredit(1, [set(1, { timed: true })]).base).toBe(225)
  const miss = set(1, { amount: 0, effort: 'Failed' })
  expect(dailyCredit(1, [miss]).base).toBe(225)
  expect(hall([miss])).toEqual([])
  expect(hall([set(1, { amount: 1, effort: 'Failed' })]).map((r) => r.kind)).toEqual(['single', 'volume', 'exposure'])
})

test('respects plan, active timers, bodyweight rate and measured duration for holds', () => {
  const start = new Date(2026, 2, 8)
  const end = new Date(+start + 11200)
  const sets = [
    { id: 'a', start, end, reps: 3, bodyLoad: { body: 80, kind: 'assisted' as const, amount: 10 } },
    { id: 'b', planned: true },
    { id: 'c', start },
  ]
  const logs = evidence(
    { id: 's', exercises: [{ id: 'e', title: 'Hang', sets }] },
    { Hang: { bodyWeightRate: 75, trackingMode: 'Time', loadingDistribution: {}, tensionPercentage: 100 } },
  )
  expect(logs).toHaveLength(1)
  expect(logs[0]).toMatchObject({ amount: 11.2, kg: 50, timed: true })
  expect(hall(logs)[0].value).toBe(560)
})

test('compares each lift with its own preceding 30 dates, never manufactures a win on a rest day', () => {
  const logs = [set(1, { kg: 110 }), set(2), set(3, { kg: 105 })]
  expect(kinds(logs, 31)).toEqual([])
  expect(kinds([set(1), set(31, { kg: 101 })], 60)).toEqual(['strength'])
  expect(kinds([set(1), set(31, { kg: 101 })], 61)).toEqual([])
  expect(kinds([set(1), set(32, { kg: 101 })], 32)).toEqual([])
  expect(kinds([set(1), set(32, { kg: 101 })], 30)).toEqual([])
})

test('compares exact loads and reps, dual bests and stronger same-day evidence', () => {
  const next = set(2, { kg: 110, amount: 9, effort: 'Failed' })
  expect(kinds([set(1), next])).toEqual(['strength', 'repetitions'])
  expect(kinds([set(1, { amount: 9 }), set(1, { kg: 110 }), next])).toEqual(['strength', 'repetitions'])
  expect(kinds([set(1), set(2, { kg: 105 }), set(2, { kg: 110 })])).toEqual(['strength'])
  expect(kinds([set(1, { kg: 110 }), set(2, { kg: 105 })])).toEqual([])
  expect(kinds([set(1, { body: true }), set(2, { kg: 101, body: true })])).toEqual(['strength'])
  expect(kinds([set(1, { timed: true }), set(2, { timed: true, amount: 9 })])).toEqual(['endurance'])
  expect(kinds([set(1, { side: 'Left' }), set(2, { kg: 101, side: 'Right' })])).toEqual([])
})

test('consistency requires distinct days and regained medals celebrate again', () => {
  expect(kinds(visit(1))).toEqual([])
  const first = medals([set(1), set(2), set(3)], 3)
  const renewed = medals([set(1), set(2), set(3), set(4)], 4)
  expect(first[0].kind).toBe('consistency')
  expect(renewed[0].after[0].day).toBe(4)
  expect(medalChanges(first, renewed)).toEqual({ gained: [], lost: [] })
  expect(medalChanges(first, []).lost).toEqual(first)
  expect(medalChanges([], first).gained).toEqual(first)
})

test('compares equal structures and refuses to reward extra rest or extra effort', () => {
  const before = visit(1)
  const later = visit(2, [8, 8, 9])
  expect(kinds([...before, ...later])).toContain('persistence')
  expect(kinds([...before, ...visit(2, [8, 8, 9], 121)])).not.toContain('persistence')
  expect(kinds([...before, ...visit(2, undefined, 115)])).toContain('density')
  expect(kinds([...before, ...visit(2, undefined, 116)])).not.toContain('density')
  expect(compareVisits(before, later.slice(0, 2))).toBeUndefined()
  for (const patch of [{ effort: undefined }, { grouped: true }, { interrupted: true }, { amount: 0 }, { side: 'Left' as const }, { kg: undefined }])
    expect(compareVisits(before, [{ ...later[0], ...patch }, ...later.slice(1)])).toBeUndefined()
  expect(headline([...before, ...later, set(3, { movement: 'Other' })])?.change).toBe('more')
  expect(headline([...before, ...visit(2)])).toBeUndefined()
})

test('whole ten-minute window is inclusive and cannot cross a missing, overlapping or grouped set', () => {
  const exact = visit(1, [8, 8, 8], 255)
  const score = (sets: TLift[]) => hall(sets).find((r) => r.kind === 'ten')?.value
  expect(score(exact)).toBe(2400)
  expect(score(visit(1, [8, 8, 8], 255.001))).toBe(1600)
  for (const patch of [{ grouped: true }, { seconds: undefined }, { interrupted: true }, { amount: 0 }, { side: 'Right' as const }])
    expect(score([exact[0], { ...exact[1], ...patch }, exact[2]])).toBeUndefined()
  expect(score(visit(1, [8, 8], -1))).toBeUndefined()
  expect(hall(visit(1, [8, 0, 8])).map((r) => r.kind)).not.toContain('three')
  expect(hall(visit(1, [8, 8, 8, 9])).find((r) => r.kind === 'three')?.value).toBe(2500)
})

test('keeps dated records, ties and prior bests independent of later wins', () => {
  const start = new Date(2026, 5, 1)
  const day = calendarDay(start)
  const rows = [set(day - 1, { kg: 90 }), set(day), set(day + 1), set(day + 30, { kg: 110 })]
  const june = hall(rows, { from: start, until: new Date(2026, 6, 1) }).find((r) => r.kind === 'volume')!
  expect(june.value).toBe(800)
  expect(june.prior?.value).toBe(720)
  expect(june.ties).toHaveLength(1)
  expect(hall(rows).find((r) => r.kind === 'volume')?.value).toBe(880)
  expect(hall(rows).some((r) => r.kind === 'single')).toBe(false)
})

test('holds use each tension fraction for aggregate exposure', () => {
  const holds = visit(1, [8, 9]).map((s) => ({ ...s, timed: true }))
  expect(hall(holds).find((r) => r.kind === 'holds')?.value).toBe(4500)
  expect(hall([holds[0], { ...holds[1], fraction: undefined }]).some((r) => r.kind === 'holds')).toBe(false)
})

test('calendar schedules require a previous check and cancel stale batches', async () => {
  const sunday = calendarDay(new Date(2026, 2, 8))
  expect(due('daily', undefined, sunday)).toBe(false)
  expect(due('weekly', sunday, sunday + 1)).toBe(true)
  expect(due('manual', sunday, sunday + 99)).toBe(false)
  expect(due('monthly', sunday, sunday + 1)).toBe(false)
  expect(due('monthly', sunday, sunday + 31)).toBe(true)
  await expect(calculate([], {}, sunday, () => false)).rejects.toThrow()
  expect((await calculate([], {}, sunday, () => true)).snapshot.days).toEqual([])
})
