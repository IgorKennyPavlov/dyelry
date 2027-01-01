import { expect, test } from 'bun:test'

import { getExerciseTrends } from '@/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends'
import { getReport } from '@/app/progress/report/workload'
import { achievedRate } from '@/app/workouts/workout-detail/achieved-rate'
import { loadIssues } from '@/shared/load-issues'
import { movementImpact } from '@/shared/movement-impact'
import type { IExerciseDataProps, ISessionProps, ISetProps } from '@/shared/types'

const start = new Date(1000)
const end = new Date(31000)
const set = (id: string, amount: number): ISetProps => ({
  id,
  start,
  end,
  bodyLoad: { kind: amount > 0 ? 'weighted' : 'assisted', body: 80, amount: Math.abs(amount) },
  reps: 8,
})
const session = (sets: ISetProps[]): ISessionProps => ({ id: 's', exercises: [{ id: 'e', title: 'Dip', sets }] })
const exercise: IExerciseDataProps = { trackingMode: 'Reps', tensionPercentage: 100, bodyWeightRate: 65, loadingDistribution: { Pecs: 50 } }
const data = { Dip: exercise }

test('enabling bodyweight keeps ordinary weights consistent across reports', () => {
  const sets = [{ id: 'a', start, end, weight: 80, reps: 10 }]
  const sessions = [session(sets)]
  const dip = { ...exercise, loadingDistribution: { Pecs: 100 } }
  const [point] = getExerciseTrends(sessions, 'Dip', 'Reps', undefined, dip.bodyWeightRate)
  expect(point.totalVolume[0].value).toBe(800)
  expect(achievedRate(sets, 2, dip.bodyWeightRate)).toBe(400)
  expect(getReport(sessions, { Dip: dip }).muscles[0]).toMatchObject({ volume: [800, 800], exposure: [2400, 2400] })
})

test('re-enabling bodyweight applies the new rate only to structured sets', () => {
  const { sessions: converted } = movementImpact(
    { sessions: [session([set('first', 10)])], templates: [], exerciseData: { Dip: { ...exercise, bodyWeightRate: 65 } } },
    { source: 'Dip' },
  )
  const sets = converted[0].exercises![0].sets!
  expect(sets[0].weight).toBe(62)

  const updated = [session([...sets, set('second', 10)])]
  expect(sets).toHaveLength(1)
  const [point] = getExerciseTrends(updated, 'Dip', 'Reps', undefined, 70)
  expect(point.sets.map((entry) => entry.weight)).toEqual([62, 66])
  expect(point.totalVolume[0].value).toBe(1024)
  const report = getReport(updated, { Dip: { ...exercise, bodyWeightRate: 70 } })
  expect(report.muscles[0]).toMatchObject({ volume: [512, 512], exposure: [1920, 1920] })
})

test('weekly muscle share follows effective weight while the exercise shows full kg', () => {
  const sessions = [session([set('a', 10)])]
  const [point] = getExerciseTrends(sessions, 'Dip', 'Reps', undefined, 65)
  expect(point.maxWeight[0].value).toBe(62)
  expect(point.totalVolume[0].value).toBe(496)
  expect(getReport(sessions, data).muscles[0]).toMatchObject({ volume: [248, 248], exposure: [930, 930], tension: [15, 15] })
  expect(getReport(sessions, { Dip: { ...exercise, bodyWeightRate: 70 } }).muscles[0].volume[0]).toBe(264)
})
test('exclude only negative effective loads and locate the affected side', () => {
  const sets = [set('a', -10), { ...set('b', -55), side: 'Left' as const }]
  const sessions = [session(sets)]
  const [point] = getExerciseTrends(sessions, 'Dip', 'Reps', undefined, 65)
  expect(point.totalVolume[0]).toMatchObject({ value: 336, partial: true })
  expect(point.maxWeight[0]).toMatchObject({ value: 42, partial: true })
  expect(point.totalVolume[1].partial).toBe(false)
  expect(getReport(sessions, data).muscles[0]).toMatchObject({ sets: 2, tension: [30, 15], volume: [168, 168], exposure: [630, 630] })
  expect(achievedRate(sets, 2, 65)).toBe(168)
  expect(loadIssues(sessions, data, { muscle: 'Pecs', side: 'Left', metric: 'volume' })).toMatchObject([
    { sessionID: 's', exerciseID: 'e', setID: 'b', number: 2, kg: -3 },
  ])
  expect(loadIssues(sessions, data, { side: 'Right' })).toEqual([])
  expect(loadIssues(sessions, data, { muscle: 'Bis' })).toEqual([])
  expect(loadIssues(sessions, { Dip: { ...exercise, bodyWeightRate: 70 } })).toEqual([])
  expect(getExerciseTrends([session([sets[0], set('b', -50)])], 'Dip', 'Reps', undefined, 65)[0].totalVolume[0].value).toBe(352)
})

test('a missed assisted rep cannot make Max weight partial or trigger its warning', () => {
  const sessions = [session([set('lift', -10), { ...set('miss', -55), reps: 0 }])]
  const [point] = getExerciseTrends(sessions, 'Dip', 'Reps', undefined, 65)

  expect(point.maxWeight[0]).toMatchObject({ value: 42, partial: false })
  expect(loadIssues(sessions, data, { metric: 'weight' })).toEqual([])
  expect(loadIssues(sessions, data)).toMatchObject([{ setID: 'miss', kg: -3 }])
})

test('missing rate, zero and excluded values remain distinct', () => {
  const records = [session([set('a', -55)])]
  expect(getReport(records, data).muscles[0].volume).toEqual([null, null])
  expect(getReport(records, { Dip: { ...exercise, bodyWeightRate: undefined } }).muscles[0].exposure).toEqual([null, null])
  expect(getReport([session([set('b', -52)])], data).muscles[0].volume).toEqual([0, 0])
  expect(achievedRate([set('z', -52)], 1, 65)).toBe(0)
  expect(getExerciseTrends(records, 'Dip', 'Reps')[0].sets[0]).toMatchObject({ weight: null, reps: 8 })
})
test('a timed hold keeps its time and exposure without rep volume', () => {
  const record = { ...set('a', 3), reps: undefined }
  const sessions = [session([record])]
  const timed = { Dip: { ...exercise, trackingMode: 'Time' as const } }
  expect(getReport(sessions, timed).muscles[0]).toMatchObject({ tension: [15, 15], exposure: [825, 825], volume: [null, null] })
  const [point] = getExerciseTrends(sessions, 'Dip', 'Time', undefined, 65)
  expect(point.maxWeight[0].value).toBe(55)
  expect(point.totalTime[0].value).toBe(30)
  expect(point.maxTime[0].value).toBe(30)
  expect(loadIssues([session([set('a', -55)])], timed, { metric: 'volume' })).toEqual([])
})
