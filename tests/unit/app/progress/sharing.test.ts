import { expect, test } from 'bun:test'
import { createInstance } from 'i18next'

import { getExerciseTrends } from '@/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends'
import { summarizeMuscles } from '@/app/progress/muscles/muscle-summary'
import { headline } from '@/app/progress/overview/comparison'
import { evidence } from '@/app/progress/overview/evidence'
import { hall } from '@/app/progress/overview/records'
import { calculate } from '@/app/progress/overview/refresh'
import { calendarDay } from '@/app/progress/period/period'
import { getReport } from '@/app/progress/report/workload'
import { hallReport, medalsReport, xpReport } from '@/app/progress/sharing/game-reports'
import { exportReport, sensitive } from '@/app/progress/sharing/report'
import { exerciseChart, movementsReport, musclesReport } from '@/app/progress/sharing/workload'
import en from '@/shared/i18n/en-US.json'
import type { ISessionProps } from '@/shared/types'

const i18n = createInstance()
await i18n.init({ lng: 'en', resources: { en: { translation: en } } })
const t = i18n.getFixedT('en')

const exerciseData = {
  Pull: { bodyWeightRate: 100, loadingDistribution: { Bis: 50 }, tensionPercentage: 80 },
  Press: { loadingDistribution: { Pecs: 100, Tris: 50 }, tensionPercentage: 100 },
  Hang: { trackingMode: 'Time' as const, loadingDistribution: { Bis: 100 }, tensionPercentage: 50 },
}

const session = (day: number, weight: number): ISessionProps => {
  const start = new Date(2026, 5, day, 9)
  const end = new Date(+start + 20000)
  const common = { id: 'private-set', start, end, feels: 'Failed' as const, comment: 'private-comment' }
  return {
    id: 'private-session' + day,
    title: 'private-title',
    exercises: [
      { id: 'private-pull', title: 'Pull', sets: [{ ...common, bodyLoad: { body: 80, kind: 'only' }, reps: 10 }] },
      { id: 'private-press', title: 'Press', sets: [{ ...common, weight, reps: 10 }] },
      { id: 'private-hang', title: 'Hang', sets: [{ ...common, weight: 60 }] },
    ],
  }
}

const periodSessions = [session(1, 150), session(8, 160)]
const source = { periodSessions, exerciseData }
const checked = calendarDay(new Date(2026, 5, 9))
const calculateXP = () => calculate(periodSessions, exerciseData, checked, () => true)

test('the default export removes bodyweight results, preserves independent evidence and never serializes the store', () => {
  const points = getExerciseTrends(periodSessions, 'Pull', 'Reps', undefined, 100)
  const selection = exerciseChart(source, 'Pull', 'maxVolume', points, 1, t)
  const hidden = exportReport(selection, false)
  expect(hidden.omittedRows).toBe(2)
  expect(hidden.rows).toEqual([])
  expect(hidden.inputs[0].reps).toBe(10)
  expect(hidden.inputs[0].effectiveKg).toBeUndefined()
  expect(JSON.stringify(hidden)).not.toContain('private-')
  const full = exportReport(selection, true)
  expect(full.rows[1]).toMatchObject({ selected: true, value: 800 })
  expect(full.inputs[1].effectiveKg).toBe(80)
  expect(exportReport(selection, false)).toEqual(hidden)
})

test('records with repeated set IDs have unique local references, tied performances and an earlier baseline', () => {
  const lifts = [...periodSessions, session(32, 170)].flatMap((s) => evidence(s, exerciseData))
  const range = { from: new Date(2026, 5, 8), until: new Date(2026, 6, 1) }
  const report = exportReport(hallReport(hall(lifts, range), t, range), true)
  const row = report.rows.find((r) => r.kind === 'volume' && r.label === 'Press')!
  expect(row.value).toBe(1600)
  expect(row.previous).toBe(1500)
  expect(report.inputs[row.baseline![0] - 1].effectiveKg).toBe(150)
  expect(report.inputs[row.inputs[0] - 1].effectiveKg).toBe(160)
  const all = exportReport(hallReport(hall(lifts), t), true)
  expect(all.rows.find((r) => r.kind === 'volume' && r.label === 'Press')!.value).toBe(1700)
  const hold = all.rows.find((r) => r.kind === 'exposure' && r.label === 'Hang')!
  const input = all.inputs[hold.inputs[0] - 1]
  expect(hold.value).toBe(input.effectiveKg! * input.seconds! * input.tensionFraction!)
  expect(hold.ties).toHaveLength(2)
  expect(new Set(all.inputs.map((s) => s.ref)).size).toBe(all.inputs.length)
  expect(JSON.stringify(all)).not.toContain('private-')
})

test('side totals and muscle shares are reproducible and hide only dependent results', () => {
  const summaries = summarizeMuscles(getReport(periodSessions, exerciseData), undefined)
  const rows = (['Bis', 'Tris'] as const).map((id) => ({ id, summary: summaries.get(id)! }))
  const selection = musclesReport(source, 'exposure', rows, t)
  const report = exportReport(selection, false)
  expect(report.rows).toHaveLength(1)
  const expected = report.rows[0].inputs.reduce((value, ref) => {
    const s = report.inputs[ref - 1]
    return value + (s.effectiveKg! * s.seconds! * s.tensionFraction! * s.assignments!.Tris!) / 100
  }, 0)
  expect(report.rows[0].value).toEqual([expected, expected])
  expect(exportReport(selection, true).rows).toHaveLength(2)
  const independent = musclesReport(source, 'tension', rows, t)
  expect(sensitive(independent)).toBe(false)
  expect(exportReport(independent, false).inputs.every((s) => s.effectiveKg === undefined)).toBe(true)
})

test('filtered XP keeps the full-day match but excludes unrelated movements, levels and private multipliers', async () => {
  const check = await calculateXP()
  const report = xpReport(check, undefined, undefined, t, { query: 'preSS', muscle: 'Tris' })
  expect(exportReport(report, false).dailyMultipliers).toBeUndefined()
  expect(exportReport(report, false).rows).toHaveLength(0)
  const full = exportReport(report, true)
  expect(full.inputs.map((s) => s.movement)).toEqual(['Press', 'Press'])
  expect(full.level).toBeUndefined()
  const sum = full.inputs.reduce((value, s) => value + ((s.effectiveKg! * s.reps! * 1.05 + s.seconds! * 10) / 3) * full.dailyMultipliers![s.date], 0)
  expect(full.xp).toBeCloseTo(sum)
  expect(full.rows[0].value as number).toBeCloseTo(sum)
})

test('period XP and lifetime XP share reproducible inputs and stay independent of medal expiry', async () => {
  const check = await calculateXP()
  const range = { from: new Date(2026, 5, 8), until: new Date(2026, 5, 10) }
  const selected = xpReport(check, range, undefined, t)
  const full = exportReport(selected, true)
  expect(full.xp).toBeCloseTo(800 + 160 + 1600 * 1.05 + 200 + 100 + 2500)
  expect(full.rows.reduce((n, r) => n + Number(r.value), 0)).toBeCloseTo(full.xp!)
  expect(full.lifetimeXP!).toBeGreaterThan(full.xp!)
  expect(exportReport(selected, false).xp).toBeUndefined()
  const expired = await calculate(periodSessions, exerciseData, checked + 31, () => true)
  expect(expired.snapshot.medals).toEqual([])
  expect(exportReport(xpReport(expired, range, undefined, t), true).lifetimeXP).toBe(full.lifetimeXP)
  const result = exportReport(medalsReport(check.snapshot.medals, checked, t), false)
  expect(result.rows[0].baseline).toHaveLength(1)
  expect(result.inputs.map((s) => s.movement)).toEqual(['Press', 'Press'])
})

test('a headline links to both comparison dates and the Movement report shares only selected names', async () => {
  const sessions = periodSessions.map((s) => ({ ...s, exercises: s.exercises!.filter((e) => e.title === 'Press') }))
  const result = await calculate(sessions, exerciseData, checked, () => true)
  const doc = exportReport(xpReport(result, undefined, headline(result.lifts), t), false)
  expect(doc.comparison).toEqual({ baseline: [1], recent: [2], restChangeSeconds: 0 })
  expect(doc.inputs.map((s) => s.effectiveKg)).toEqual([150, 160])
  const selection = movementsReport(source, [{ id: 'Pull', sets: 2 }], t)
  expect(sensitive(selection)).toBe(false)
  expect(exportReport(selection, false).inputs.map((s) => s.movement)).toEqual(['Pull', 'Pull'])
})

test('the chart keeps both sides of a partial result and distinguishes repeated identifiers', () => {
  const start = new Date(2026, 5, 8)
  const sessions = [
    {
      id: 'session',
      exercises: [
        { id: 'left', title: 'Press', sets: [{ id: 'a', weight: 30, reps: 3, side: 'Left' as const, start }] },
        {
          id: 'right',
          title: 'Press',
          sets: [
            { id: 'a', weight: 40, reps: 2, side: 'Right' as const, start },
            { id: 'b', weight: 30, side: 'Right' as const, start },
          ],
        },
      ],
    },
  ]
  const points = getExerciseTrends(sessions, 'Press')
  const selection = exerciseChart({ periodSessions: sessions, exerciseData }, 'Press', 'totalVolume', points, 0, t)
  const doc = exportReport(selection, false)
  expect(doc.rows[0]).toMatchObject({ value: [90, 80], partial: true, inputs: [1, 2, 3] })
  expect(doc.inputs.map((s) => s.side)).toEqual(['Left', 'Right', 'Right'])
  expect(doc.inputs[2].reps).toBeNull()
  expect(doc.inputs[0].exercise).not.toEqual(doc.inputs[1].exercise)
})

test('assisted and weighted holds only expose effective kg by choice, while time stays shareable', () => {
  const start = new Date(2026, 5, 8)
  const end = new Date(+start + 35000)
  const sets = ['assisted', 'weighted'].map((kind, i) => ({
    id: String(i),
    start,
    end,
    bodyLoad: { body: 80, kind: kind as 'assisted' | 'weighted', amount: 10 },
  }))
  const sessions = [{ id: 'session', exercises: [{ id: 'exercise', title: 'Hang', sets }] }]
  const data = { Hang: { ...exerciseData.Hang, bodyWeightRate: 75 } }
  const rows = hall(evidence(sessions[0], data))
  const selection = hallReport(rows, t)
  const hidden = exportReport(selection, false)
  expect(hidden.rows).toEqual([])
  expect(hidden.inputs.every((s) => s.effectiveKg === undefined && s.seconds === 35)).toBe(true)
  const full = exportReport(selection, true)
  expect(full.rows.find((s) => s.kind === 'holds')!.value).toBe((50 + 70) * 35 * 0.5)
  expect(JSON.stringify(full)).not.toContain('"body":80')

  const chart = exerciseChart(
    { periodSessions: sessions, exerciseData: data },
    'Hang',
    'totalTime',
    getExerciseTrends(sessions, 'Hang', 'Time', undefined, 75),
    0,
    t,
  )
  expect(sensitive(chart)).toBe(false)
  expect(exportReport(chart, false).rows[0].value).toBe(70)
})

test('switching result mode cannot surface a stale bodyweight baseline in medals or exposure', async () => {
  const check = await calculateXP()
  const bench = check.lifts.filter((s) => s.movement === 'Press')
  const before = { ...bench[0], body: true, kg: 80 }
  const after = { ...bench[1], body: true, kg: 85 }
  const medal = medalsReport([{ kind: 'strength', before: [before], after: [after] }], checked, t)
  const privateReport = exportReport(medal, false)
  expect(privateReport.omittedRows).toBe(1)
  expect(privateReport.inputs.every((input) => input.effectiveKg === undefined)).toBe(true)
  expect(exportReport(medal, true).rows[0].baseline).toHaveLength(1)
  expect(exportReport(hallReport(hall([before, after]), t), false).rows).toEqual([])
})
