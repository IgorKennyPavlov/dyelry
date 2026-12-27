import { expect, test } from 'bun:test'

import { selectedIndex, trendScale, trendWindow } from '@/features/stats/trend'

test('selection follows session identity and defaults to latest when absent', () => {
  const points = [{ id: 'a' }, { id: 'b' }]
  expect(selectedIndex(points, 'a')).toBe(0)
  expect(selectedIndex(points, 'gone')).toBe(1)
  expect(selectedIndex([])).toBe(-1)
})

test('a bounded sliding window keeps each session directly selectable', () => {
  const count = 10000
  for (const index of [0, 1, 42, 9998, 9999]) {
    const window = trendWindow(count, index)
    expect(window.size).toBe(21)
    expect(window.nearest(window.x(index - window.start))).toBe(index)
    expect(window.nearest(-1)).toBeGreaterThanOrEqual(0)
    expect(window.nearest(2)).toBeLessThan(count)
  }
  expect(trendWindow(1, 0).x(0)).toBe(0.5)
})

test('signed, extreme and flat data stay inside the plot', () => {
  const { y } = trendScale([-Number.MAX_VALUE, 0, Number.MAX_VALUE])
  expect(y(0)).toBe(0.5)
  expect(y(Number.MAX_VALUE)).toBe(0)
  expect(y(-Number.MAX_VALUE)).toBe(1)
  expect(trendScale([-5, -5]).y(-5)).toBe(0.5)
})
