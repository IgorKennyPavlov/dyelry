import { test, expect } from 'bun:test'

import { pendingCues } from '@/app/workouts/cues'
import type { TPrescription } from '@/shared/prescription'
import type { ISessionProps } from '@/shared/types'

const start = new Date(10000)

const fixture = (duration?: TPrescription['duration'], end?: Date): ISessionProps[] => [
  { id: 's', exercises: [{ title: 'Hang', id: 'e', sets: [{ id: '1', start, end, prescription: { duration, restAfter: 10 } }] }] },
]

test('only future timed thresholds play once, including equal, open and fractional limits', () => {
  expect(pendingCues(fixture([30, 45]), 10001)).toEqual([
    { at: 40000, upper: false },
    { at: 55000, upper: true },
  ])

  expect(pendingCues(fixture([30, 45]), 40000)).toEqual([{ at: 55000, upper: true }])
  expect(pendingCues(fixture([30, 30]), 10001)).toHaveLength(1)
  for (const t of [1.5, [1.5, null], [null, 1.5]] as const)
    expect(pendingCues(fixture(structuredClone(t) as TPrescription['duration']), 10001)).toEqual([{ at: 11500, upper: false }])

  expect(pendingCues(fixture('max'), 10000)).toEqual([])
  expect(pendingCues(fixture(), 10000)).toEqual([])
})

test('stop replaces hold cues with rest until another exercise actually starts', () => {
  const sessions = fixture(45, new Date(23000))
  const set = { id: 'other', start: undefined as Date | undefined }
  sessions[0].exercises?.push({ id: 'e2', title: 'Next', sets: [set] })

  expect(pendingCues(sessions, 23500)).toEqual([{ at: 33000, upper: false }])
  expect(pendingCues(sessions, 33001)).toEqual([])
  set.start = new Date(25400)

  expect(pendingCues(sessions, 25500)).toEqual([])
})
