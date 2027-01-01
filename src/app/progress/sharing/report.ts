import type { TFunction } from 'i18next'

import { dateText, occurrence, sourceKey, type TLift } from '../overview/evidence'
import { rules } from '../overview/experience'
import { calendarDay, type IRange } from '../period/period'
import type { TSideTotals } from '../report/workload'

import type { TMuscle } from '@/shared/constants'

export interface IResultRow {
  label: string
  value: number | TSideTotals | null
  weeklyAverage?: number | TSideTotals
  unit: string
  lifts: TLift[]
  muscle?: TMuscle
  detail?: string
  selected?: boolean
  partial?: boolean
  previous?: number
  related?: TLift[]
  ties?: TLift[][]
  kind?: string
}

interface IComparison {
  before: TLift[]
  after: TLift[]
  rest: number
}

export interface ISelection {
  title: string
  metric: string
  subtitle: string
  rows: IResultRow[]
  rule: string
  scope?: IRange
  visual?: 'chart' | 'map'
  checked?: number
  comparison?: IComparison
  lifetimeXP?: number
  dependsOnBody?: boolean
  dailyMultipliers?: Record<string, number>
  level?: number
  xp?: number
  summary?: string
  sources?: TLift[]
  load: boolean
  time?: boolean
  game?: boolean
}

export const dates = (range?: IRange) => (range ? [dateText(calendarDay(range.from)), dateText(calendarDay(range.until) - 1)] : undefined)

const involved = (row: IResultRow) => [...row.lifts, ...(row.related ?? []), ...(row.ties ?? []).flat()]
const unique = (lifts: TLift[]) => Array.from(new Map(lifts.map((l) => [sourceKey(l), l])).values())

const inputRows = (sets: TLift[], report: ISelection, include: boolean) => {
  const occurrences = new Map(Array.from(new Set(sets.map(occurrence)), (id, i) => [id, i + 1]))
  const sessions = new Map(Array.from(new Set(sets.map((s) => s.session)), (id, i) => [id, i + 1]))
  const starts = new Map<string, number>()
  sets.forEach((s) => {
    if (s.start !== undefined) starts.set(occurrence(s), Math.min(s.start, starts.get(occurrence(s)) ?? Infinity))
  })

  const muscles = report.rows.flatMap((row) => (row.muscle ? [row.muscle] : []))
  return sets.map((s, i) => {
    const loaded = report.load && (!s.body || include)
    const start = starts.get(occurrence(s))
    const assignments = Object.entries(s.distribution).filter(([key]) => muscles.includes(key as TMuscle))
    return {
      ref: i + 1,
      session: sessions.get(s.session),
      exercise: occurrences.get(occurrence(s)),
      position: s.position + 1,
      date: dateText(s.day),
      movement: s.movement,
      side: s.side,
      mode: s.timed ? 'seconds' : 'reps',
      effectiveKg: loaded ? (s.kg ?? null) : undefined,
      bodyweight: loaded ? s.body : undefined,
      reps: s.timed ? undefined : (s.amount ?? null),
      seconds: report.time || s.timed ? (s.seconds ?? null) : undefined,
      offsetMs: report.time && start !== undefined && s.start !== undefined ? s.start - start : undefined,
      tensionFraction: report.time ? s.fraction : undefined,
      effort: report.game ? s.effort : undefined,
      assignments: report.metric === 'xp' ? s.distribution : muscles.length ? Object.fromEntries(assignments) : undefined,
    }
  })
}

export const sensitive = (report: ISelection) =>
  report.load && (!!report.dependsOnBody || !!report.sources?.some((s) => s.body) || report.rows.some((row) => involved(row).some((s) => s.body)))

export const exportReport = (report: ISelection, include: boolean) => {
  const hidden = !include && sensitive(report)
  const blockXP = hidden && report.metric === 'xp'
  const sources = unique([...(report.sources ?? []), ...report.rows.flatMap(involved)])
  const references = new Map(sources.map((s, i) => [sourceKey(s), i + 1]))
  const refs = (sets: TLift[]) => sets.map((s) => references.get(sourceKey(s))!)
  const rows = report.rows.flatMap((row) => {
    if (blockXP || (hidden && involved(row).some((s) => s.body))) return []
    return [
      {
        label: row.label,
        value: row.value,
        weeklyAverage: row.weeklyAverage,
        unit: row.unit,
        detail: row.detail,
        selected: row.selected,
        partial: row.partial,
        muscle: row.muscle,
        kind: row.kind,
        previous: row.previous,
        inputs: refs(row.lifts),
        baseline: row.related && refs(row.related),
        ties: row.ties?.map(refs),
      },
    ]
  })

  return {
    format: 'DYELryProgress',
    version: 1,
    calculationVersion: rules.version,
    title: report.title,
    metric: report.metric,
    subtitle: report.subtitle,
    period: dates(report.scope) ?? 'all',
    checked: report.checked === undefined ? undefined : dateText(report.checked),
    bodyweightOmitted: hidden,
    omittedRows: report.rows.length - rows.length,
    method: report.rule,
    xpRules: report.metric === 'xp' ? rules : undefined,
    comparison:
      !hidden && report.comparison
        ? { baseline: refs(report.comparison.before), recent: refs(report.comparison.after), restChangeSeconds: report.comparison.rest }
        : undefined,
    lifetimeXP: blockXP ? undefined : report.lifetimeXP,
    dailyMultipliers: blockXP ? undefined : report.dailyMultipliers,
    level: blockXP ? undefined : report.level,
    xp: blockXP ? undefined : report.xp,
    summary: hidden ? undefined : report.summary,
    visual: report.visual,
    rows,
    inputs: inputRows(sources, report, include),
  }
}

export type TDocument = ReturnType<typeof exportReport>
export type TRow = TDocument['rows'][number]

export const amountText = (row: TRow, t: TFunction, language: string) => {
  const show = (value: number | null) => (value === null ? '--' : value.toLocaleString(language, { maximumFractionDigits: 2 }))
  const { value, unit } = row
  const amount = Array.isArray(value)
    ? value[0] === value[1]
      ? show(value[0])
      : t('list.stats.sideTotals', { left: show(value[0]), right: show(value[1]) })
    : show(value)
  return amount + ' ' + unit + (row.partial ? ' *' : '')
}
