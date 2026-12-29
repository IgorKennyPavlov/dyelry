import { expect, test } from 'bun:test'

import { customRange, getPeriodRange, midnight, selectSessions, shiftRange } from '@/app/progress/period/period'
import { getStats } from '@/app/progress/report/workload'
import type { ISessionProps } from '@/shared/types'

const sunday = new Date(2027, 0, 3, 22)
const monday = new Date(2026, 11, 28)
const session = (start: Date): ISessionProps => ({
  id: String(start.valueOf()),
  exercises: [
    {
      id: 'exercise',
      title: 'Hang',
      sets: [
        { id: 'pending', planned: true },
        { id: 'active', start },
      ],
    },
  ],
})

test('includes entire local dates by first started slot and advances at midnight', () => {
  const first = session(monday)
  const last = session(new Date(2027, 0, 3, 23, 59, 59, 999))
  const history = [{ id: 'empty' }, session(new Date(NaN)), session(new Date(+monday - 1)), first, last, session(new Date(2027, 0, 4))]
  expect(selectSessions([], undefined)).toEqual([])
  expect(selectSessions(history, getPeriodRange('all', sunday))).toEqual(history.slice(2))
  ;[midnight(sunday), sunday].forEach((now) => {
    expect(selectSessions(history, getPeriodRange(7, now))).toEqual([first, last])
  })
  expect(selectSessions(history, getPeriodRange(7, midnight(sunday, 1)))).toEqual(history.slice(4))
  expect(getStats([first], { Hang: { tensionPercentage: 100, loadingDistribution: { Forearms: 100 } } })?.[0].sets).toBe(1)
})

test('validates inclusive dates before selecting a custom period', () => {
  expect(customRange(sunday, sunday, sunday)).toEqual({ from: midnight(sunday), until: midnight(sunday, 1) })
  expect(customRange(sunday, monday, sunday)).toBeUndefined()
  expect(customRange(monday, midnight(sunday, 1), sunday)).toBeUndefined()
  expect(customRange(new Date(NaN), sunday, sunday)).toBeUndefined()
  ;([7, 30, 90] as const).forEach((days) => expect(getPeriodRange(days, sunday)).toEqual(customRange(midnight(sunday, 1 - days), sunday, sunday)))
})

test('adjacent weeks share a local midnight across spring and autumn clock changes', () => {
  ;[new Date(2026, 2, 8), new Date(2026, 10, 1)].forEach((day) => {
    const week = getPeriodRange(7, day)!
    const previous = shiftRange(week, -1)
    expect(previous.until).toEqual(week.from)
    expect(previous.from).toEqual(midnight(day, -13))
    expect(shiftRange(previous, 1)).toEqual(week)
  })
})
