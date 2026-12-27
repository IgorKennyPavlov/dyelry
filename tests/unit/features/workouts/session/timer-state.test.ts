import { expect, test } from 'bun:test'

import { formatElapsed, timerState } from '../../../../../src/features/workouts/session/timer-state'

const start = new Date(1000)
const exercise = {
  id: 'exercise',
  title: 'Lift',
  sets: [
    { id: 'done', start, end: new Date(2000) },
    { id: 'copy', planned: true },
    { id: 'live', start },
  ],
}

test('only an omitted ID allocates the next set number', () => {
  const idle = { ...exercise, sets: [...exercise.sets.slice(0, 2), { id: 'later', planned: true }] }
  expect(timerState(idle)).toEqual({ number: 4, start: undefined })
  expect(timerState(idle, 'later')).toEqual({ number: 3, start: undefined })
  expect(timerState(idle, 'copy')).toEqual({ number: 2, start: undefined })
  expect(timerState(idle, 'missing')).toBeNull()
  expect(timerState(idle, '')).toBeNull()
  expect(timerState(idle, 'done')).toBeNull()
  expect(timerState(undefined)).toBeNull()
})

test('a running set blocks both new and planned starts on the same exercise', () => {
  expect(timerState(exercise)).toBeNull()
  expect(timerState(exercise, 'copy')).toBeNull()
  expect(timerState(exercise, 'live')).toEqual({ number: 3, start })
})

test('the clock expands to hours without wrapping at midnight', () => {
  expect(formatElapsed(0)).toBe('00:00')
  expect(formatElapsed(3599)).toBe('59:59')
  expect(formatElapsed(3600)).toBe('01:00:00')
  expect(formatElapsed(360001)).toBe('100:00:01')
})
