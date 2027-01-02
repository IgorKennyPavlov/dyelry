import type { TFunction } from 'i18next'

import type { ISelection } from './report'
import type { headline } from '../overview/comparison'
import { dateText, inPeriod, timing, sum } from '../overview/evidence'
import { creditsFor, earned, levelFor } from '../overview/experience'
import { includesLift, selectedDays, type IFocus } from '../overview/focus'
import type { TMedal } from '../overview/medals'
import type { IRecord } from '../overview/records'
import type { calculate } from '../overview/refresh'
import type { IRange } from '../period/period'

import { MusclesReadable, type TMuscle } from '@/shared/constants'

export const hallReport = (records: IRecord[], t: TFunction, range?: IRange): ISelection => ({
  title: t('game.hall'),
  subtitle: t(range ? 'game.established' : 'game.standing'),
  metric: 'records',
  scope: range,
  load: true,
  time: true,
  game: true,
  rule: 'Daily bests beat all earlier dates in the same movement, side, mode and load method. Single = exactly one rep. Volume = kg x reps. Exposure = kg x seconds x tension fraction. Exercise totals stay within one occurrence. Three = three contiguous sets. Ten = complete consecutive sets including rest within 600 seconds. Holds = sum of exposures.',
  rows: records.map((row) => {
    const first = row.sets[0]
    const unit =
      row.kind === 'single'
        ? t('game.kg')
        : t(row.kind === 'exposure' || row.kind === 'holds' ? 'units.loadExposure' : 'units.repVolume', { value: '' }).trim()
    const elapsed = timing(row.sets)?.elapsed
    const previous = row.prior ? t('game.previous') + ' ' + Number(row.prior.value.toFixed(2)) + ' ' + unit : undefined
    const detail = [
      dateText(first.day),
      first.side,
      t('game.' + row.kind),
      previous,
      row.sets.length > 1 && elapsed && t('units.seconds', { value: elapsed }),
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      label: first.movement,
      detail,
      kind: row.kind,
      unit,
      value: row.value,
      previous: row.prior?.value,
      lifts: row.sets,
      related: row.prior?.sets,
      ties: row.ties.map((tie) => tie.sets),
    }
  }),
})

export const medalsReport = (medals: TMedal[], checked: number, t: TFunction): ISelection => ({
  title: t('game.medals'),
  subtitle: dateText(checked - 29) + ' - ' + dateText(checked),
  metric: 'medals',
  checked,
  rule: 'Latest qualifying result per Movement and kind in 30 calendar days. Baselines use the preceding 30 dates at the time of each lift. Density requires 10 seconds less rest. Persistence improves later reps without losses. Consistency requires three dates. Medals award no XP.',
  time: true,
  load: true,
  game: true,
  rows: medals.map(({ kind, before, after }) => {
    const lift = after[0]
    return {
      label: lift.movement,
      kind,
      value: lift.kg ?? null,
      unit: t('game.kg') + ' × ' + lift.amount + (lift.timed ? ' s' : ''),
      detail: t('game.' + kind) + ' · ' + dateText(before[0].day) + ' → ' + dateText(lift.day),
      lifts: after,
      related: before,
    }
  }),
})

type TChecked = Awaited<ReturnType<typeof calculate>>
export const xpReport = (
  verified: TChecked,
  range: IRange | undefined,
  change: ReturnType<typeof headline>,
  t: TFunction,
  filter: IFocus = { query: '' },
): ISelection => {
  const { snapshot, lifts } = verified
  const days = snapshot.days.filter((d) => inPeriod(d.day, range))
  const total = earned(snapshot.days)
  const focused = !!filter.muscle || !!filter.query.trim()
  const parts = creditsFor(selectedDays(days, filter))
  const period = lifts.filter((s) => inPeriod(s.day, range) && includesLift(s, filter))
  const dates = new Set(period.map((s) => s.day))
  const factors = days.filter((d) => dates.has(d.day)).map(({ day, base, match }) => [dateText(day), base ? 1 + match / base : 1])
  const checked = snapshot.checked
  const comparable = change && change.after[0].day <= checked ? change : undefined
  return {
    title: t('progress.overview'),
    subtitle: t('game.checked') + ' ' + dateText(checked),
    metric: 'xp',
    scope: range,
    game: true,
    visual: 'map',
    load: true,
    time: true,
    checked,
    sources: focused ? period : lifts,
    dependsOnBody: focused && lifts.some((s) => dates.has(s.day) && s.body),
    dailyMultipliers: focused ? Object.fromEntries(factors) : undefined,
    lifetimeXP: focused ? undefined : total,
    level: focused ? undefined : levelFor(total).level,
    xp: sum(parts.map((p) => p.value)),
    comparison: comparable,
    summary: comparable ? t('game.' + comparable.change) + ' · ' + comparable.after[0].movement : undefined,
    rule: 'Level uses all source days. XP and muscle totals use the selected period. Split effective kg x reps and tension seconds x tensionRate by normalized positive assignments or unassigned. Multiply volume only by calfRate for calves and by 1 + min(bonusCap,max(0,sumPercent-100)/bonusDivisor) for all. Add min(day base,match) pro rata. For a filtered result use the provided daily multipliers instead of recalculating the match. Level L costs initial + (L-1) x increment.',
    rows: parts.map(({ muscle, value }) => {
      const id = muscle === 'unassigned' ? undefined : (muscle as TMuscle)
      return {
        label: t(id ? MusclesReadable.get(id)! : 'game.unassigned'),
        muscle: id,
        value,
        unit: 'XP',
        lifts: period.filter((s) => (id ? (s.distribution[id] ?? 0) > 0 : !Object.values(s.distribution).some((n) => n && n > 0))),
      }
    }),
  }
}
