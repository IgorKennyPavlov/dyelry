import { expect, test } from 'bun:test'

import { filterSessions, getWeek } from '@/app/sessions/session-list/weekly-sessions'

const workout = (id: string, start: Date) => ({
  id,
  title: 'Upper',
  exercises: [
    { id: 'a', title: 'Bench' },
    { id: 'b', title: 'Row' },
    { id: 'c', title: 'Жим', sets: [{ id: 's', start }] },
  ],
})

test('includes local week endpoints and undated sessions across a year boundary', () => {
  const monday = workout('1', new Date(2026, 11, 28))
  const sunday = workout('2', new Date(2027, 0, 3, 23, 59, 59, 999))
  const blank = { id: '3' }
  const sessions = [workout('4', new Date(2026, 11, 27)), monday, sunday, blank, workout('5', new Date(2027, 0, 4))]
  expect(getWeek(sessions, new Date(2027, 0, 1)).weekSessions).toEqual([monday, sunday, blank])
})

test('matches titles and exercises across duplicate names while retaining identity', () => {
  const sessions = Array.from({ length: 12 }, (_, i) => workout(String(i), new Date()))
  expect(filterSessions(sessions, '  жИМ ')).toEqual(sessions)
  expect(filterSessions(sessions, 'UPP')).toEqual(sessions)
  expect(filterSessions(sessions, 'missing')).toEqual([])
  expect(filterSessions(sessions, ' ')).toBe(sessions)
})
