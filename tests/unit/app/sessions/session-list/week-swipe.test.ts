import { expect, test } from 'bun:test'

import { weekSwipeDirection } from '@/app/sessions/session-list/week-swipe'

test('Fold7 row and blank area swipes shift one week in opposite directions', () => {
  expect(weekSwipeDirection(874 - 142, 1110 - 1120, 1080)).toBe(-1)
  expect(weekSwipeDirection(156 - 882, 691 - 691, 1080)).toBe(1)
})

test('short drags, vertical scrolls and diagonal movement keep the week', () => {
  expect(weekSwipeDirection(89, 0, 360)).toBe(0)
  expect(weekSwipeDirection(120, 350, 360)).toBe(0)
  expect(weekSwipeDirection(-120, 61, 360)).toBe(0)
  expect(weekSwipeDirection(-90, 45, 360)).toBe(1)
})
