import { expect, test } from 'bun:test'

import { copyMetrics, recentSets } from '@/app/workouts/recent-sets'
import type { ISetProps } from '@/shared/types'

const sample = (n: number): ISetProps => ({
  id: 'same',
  start: new Date(n * 100),
  end: new Date(n * 100 + 50),
  side: n % 2 ? 'Left' : 'Right',
  weight: 10 * n,
  reps: 8,
})

test('ten most recent completed sets by time and exact Movement, excluding future work and only this compound identity', () => {
  const source = Array.from({ length: 14 }, (_, n) => ({ id: 's' + n, exercises: [{ id: 'one', title: 'Press', sets: [sample(n)] }] })).reverse()
  const extra = {
    id: 's',
    exercises: [
      { id: 'one', title: 'press', sets: [sample(12)] },
      {
        id: 'two',
        title: 'Press',
        sets: [
          { ...sample(11), id: 'old' },
          { ...sample(11), id: 'p', planned: true },
          { id: 'r', start: new Date(5) },
          { id: 'bad', start: new Date(3), end: new Date(2) },
        ],
      },
    ],
  }

  const result = recentSets([extra, ...source], 'Press', { sessionID: 's11', exerciseID: 'one', setID: 'same', start: new Date(1200) }, 1400)

  expect(result).toHaveLength(10)
  expect(result.map((r) => r.set.weight)).toEqual([110, 100, 90, 80, 70, 60, 50, 40, 30, 20])
  expect(result[0].set.id).toBe('old')
  expect(result[0].set.side).toBe('Left')
  expect(result[1].set.side).toBe('Right')
  expect(recentSets(source, 'Press', undefined, 201)[0].set.weight).toBe(10)
  expect(recentSets([], 'Press')).toEqual([])
})

test('only compatible manual values replace a draft, leaving identity, effort, side and personal measurements untouched', () => {
  const original = { ...sample(8), feels: 'Failed' as const, comment: 'rest' }
  const copy = copyMetrics(original, false, false)

  expect(copy).toEqual({ weight: '80', reps: '8' })
  expect({ ...copy, reps: '7' }).toEqual({ weight: '80', reps: '7' })
  expect(original.reps).toBe(8)
  expect(copyMetrics({ ...original, weight: 0 }, true, false)).toEqual({ weight: '0' })
  expect(copyMetrics({ ...original, reps: 0 }, false, true)).toEqual({ reps: '0' })
  expect({ ...{ weight: '', reps: '7' }, ...copyMetrics({ id: 'a', reps: null, weight: 50 }, false, false) }).toEqual({ weight: '50', reps: '7' })
  const assisted = copyMetrics({ id: 'b', bodyLoad: { body: 79, amount: 15, kind: 'assisted' } }, true, true)

  expect(assisted).toEqual({ kind: 'assisted', amount: '15' })

  expect({ body: '81', ...assisted, ...copyMetrics({ id: 'c', bodyLoad: { kind: 'only', body: 80 } }, false, true) }).toEqual({
    body: '81',
    kind: 'only',
    amount: '',
  })
})
