import { expect, test } from 'bun:test'

import { workoutParentWidth } from '../../../../src/features/workouts/workout-layout'

test('the focused level keeps the larger share only when both levels fit', () => {
  expect(workoutParentWidth(659, 1)).toBe(0)
  expect(workoutParentWidth(660, 1)).toBe(303)
  expect(workoutParentWidth(420, 0.6)).toBe(0)
  expect(workoutParentWidth(750, 1)).toBe(345)
  expect(workoutParentWidth(750, 1.3)).toBe(0)
  expect(workoutParentWidth(990, 1.5)).toBe(455)
})
