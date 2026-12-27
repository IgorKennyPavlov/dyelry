import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, Text, View, FlatList, Pressable, useWindowDimensions } from 'react-native'

import { Breakdown } from './breakdown'
import { getPeriodRange, midnight, selectSessions } from './period'
import type { TPeriod } from './period'
import { PeriodSelector } from './period-selector'
import { rank } from './report'
import type { TSort } from './report'
import { ReportSearch } from './report-search'
import { useReportKeyboard } from './use-report-keyboard'
import type { IMovement, IWeeklyMuscleStats } from './weekly-stats'
import { getReport } from './weekly-stats'

import { MusclesReadable } from '@/global/constants'
import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const Stats = () => {
  const { t, i18n } = useTranslation()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<IContributionRow>()
  const sessions = useSessionsStore(({ [SESSIONS]: sessions }) => sessions)
  const describedExercises = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) => exercises)
  const [period, setPeriod] = useState<TPeriod>(7)
  const [today, setToday] = useState(() => midnight(new Date()))
  useEffect(() => {
    const refresh = () => setToday(midnight(new Date()))
    const timer = setTimeout(refresh, Math.max(0, midnight(today, 1).getTime() - Date.now()))
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh()
    })
    return () => {
      clearTimeout(timer)
      subscription.remove()
    }
  }, [today])
  const report = useMemo(
    () => getReport(selectSessions(sessions, getPeriodRange(period, today)), describedExercises, i18n.language),
    [sessions, period, today, describedExercises, i18n.language],
  )
  const [mode, setMode] = useState<'muscles' | 'exercises' | 'missing'>('muscles')
  const [query, setQuery] = useState('')
  const { width, fontScale } = useWindowDimensions()
  const compact = width / fontScale < 430
  const [showSort, setShowSort] = useState(false)
  const [sort, setSort] = useState<TSort>('most')
  const [selection, setSelection] = useState<string>()
  const [detail, setDetail] = useState('')
  const missing = report.count - report.covered
  useEffect(() => {
    if (mode === 'missing' && !missing) {
      setMode('exercises')
      setSelection(undefined)
      setDetail('')
    }
  }, [mode, missing])
  const active = mode === 'missing' && !missing ? 'exercises' : mode
  const rows: IContributionRow[] =
    active === 'muscles'
      ? report.muscles.map((item) => ({ id: item.muscle, name: t(MusclesReadable.get(item.muscle) ?? ''), sets: item.sets, item }))
      : report.movements.filter((item) => active !== 'missing' || !item.shares.size).map((item) => ({ ...item, item }))
  const max = rows.reduce((value, row) => Math.max(value, row.sets), 1)
  const visible = rank(rows, query, sort, i18n.language)
  const choose = (next: typeof mode) => {
    if (next === mode) return
    setShowSort(false)
    setMode(next)
    setSelection(undefined)
    setDetail('')
  }
  const option = (key: string, chosen: boolean, press: () => void, titleKey = key) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={t('progress.' + key)}
      accessibilityState={{ selected: chosen }}
      onPress={press}
      className={`min-h-[48px] grow shrink justify-center rounded-[14px] p-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
    >
      <Text className={`text-center font-semibold ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + titleKey)}</Text>
    </Pressable>
  )
  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
      <FlatList<IContributionRow>
        ref={list}
        style={{ marginBottom: overlap }}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.y
        }}
        scrollEventThrottle={16}
        onFocus={revealField}
        onLayout={revealField}
        className="flex-1 px-3"
        contentContainerClassName="py-3"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View className="gap-2 mb-3">
            <PeriodSelector today={today} period={period} onChange={setPeriod} />
            <View className="flex-row gap-2">
              {(['muscles', 'exercises'] as const).map((key) =>
                option(key, key === active, () => choose(key), width / fontScale < 300 ? (key === 'muscles' ? 'groups' : 'movements') : key),
              )}
            </View>
            {!!report.count && (
              <>
                <Text className="text-lg font-bold text-content-primary">
                  {t('progress.sessions')} · {report.sessions} · {t('list.stats.setCount', { count: report.count })}
                </Text>
                <Text className="text-content-primary">{t('progress.coverage', { covered: report.covered, total: report.count })}</Text>
                {!!missing &&
                  option('missing', active === 'missing', () => {
                    choose('missing')
                    setQuery('')
                  })}
                <ReportSearch label={t('progress.search') + ' - ' + t('progress.' + active)} value={query} onChange={setQuery} />
                {compact && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('progress.sort') + ', ' + t('progress.' + sort)}
                    accessibilityState={{ expanded: showSort }}
                    onPress={() => setShowSort(!showSort)}
                    className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-[14px] bg-surface-menu p-2 active:opacity-70"
                  >
                    <Text className="shrink text-center font-semibold text-content-primary">{t('progress.' + sort)}</Text>
                    <Ionicons name={showSort ? 'chevron-up' : 'chevron-down'} size={20} className="!text-icon-affordance" />
                  </Pressable>
                )}
                {(!compact || showSort) && (
                  <View className="flex-row flex-wrap gap-1">
                    {(['most', 'least', 'name'] as const).map((key) =>
                      option(key, key === sort, () => {
                        setSort(key)
                        setShowSort(false)
                      }),
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        }
        data={visible}
        keyExtractor={(row) => active + ':' + row.id}
        ListEmptyComponent={
          <Text className="py-6 text-center text-lg text-content-primary">
            {t(!report.count ? 'progress.empty' : !rows.length ? 'progress.absent' : 'progress.none')}
          </Text>
        }
        renderItem={({ item: row }) => {
          const chosen = row.id === selection && active === mode
          return (
            <View className="mb-2 rounded-[14px] border border-outline-row px-3">
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: chosen }}
                className="min-h-[60px] gap-2 py-3 active:opacity-70"
                onPress={() => {
                  setSelection(chosen ? undefined : row.id)
                  setDetail('')
                }}
              >
                <View className="flex-row flex-wrap gap-2 justify-between">
                  <Text className="shrink text-lg font-bold text-content-primary">{row.name}</Text>
                  <Text className="text-base text-content-primary">
                    {t('list.stats.setCount', { count: row.sets })} {chosen ? '▴' : '▾'}
                  </Text>
                </View>
                <View className="h-2 rounded-full bg-surface-menu">
                  <View className="h-2 rounded-full bg-action-primary" style={{ width: `${(100 * row.sets) / max}%` }} />
                </View>
              </Pressable>
              {chosen && <Breakdown selected={row.item} movements={report.movements} query={detail} onChange={setDetail} />}
            </View>
          )
        }}
      />
    </View>
  )
}

interface IContributionRow {
  id: string
  name: string
  sets: number
  item: IMovement | IWeeklyMuscleStats
}
