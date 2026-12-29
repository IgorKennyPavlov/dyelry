import { expect, test } from 'bun:test'

import { trendDuration, trendNumber, selectedIndex, trendScale, trendWindow } from '@/app/progress/trends/trend'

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

test('round totals before splitting minutes and localized fractional seconds', () => {
  expect(trendDuration(20.08 + 19.005 + 20.915, 'en-US')).toBe('1:00')
  expect(trendDuration(124.496, 'en-US')).toBe('2:04.496')
  expect(trendDuration(124.496, 'ru-RU')).toBe('2:04,496')
  expect(trendNumber(0.1 * 3, 'en-US')).toBe('0.3')
  expect(trendNumber(0.1 * 3, 'ru-RU')).toBe('0,3')
})

test('taps use the same scaled insets as the plot', () => {
  const window = trendWindow(21, 10)
  expect(window.hit(20 + 560 / 20, 600)).toBe(1)
  expect(window.hit(5 + (140 * 19) / 20, 150)).toBe(19)
})
