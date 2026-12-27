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
  expect(timerState(exercise)).toEqual({ number: 4, start: undefined })
  expect(timerState(exercise, 'copy')).toEqual({ number: 2, start: undefined })
  expect(timerState(exercise, 'live')).toEqual({ number: 3, start })
  expect(timerState(undefined)).toBeNull()
  expect(timerState(exercise, 'missing')).toBeNull()
  expect(timerState(exercise, '')).toBeNull()
  expect(timerState(exercise, 'done')).toBeNull()
})

test('the clock expands to hours without wrapping at midnight', () => {
  expect(formatElapsed(0)).toBe('00:00')
  expect(formatElapsed(3599)).toBe('59:59')
  expect(formatElapsed(3600)).toBe('01:00:00')
  expect(formatElapsed(360001)).toBe('100:00:01')
})
