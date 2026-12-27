import { useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, View, Text, Pressable, Keyboard, BackHandler } from 'react-native'

import { MuscleOverview } from './muscle-overview'
import { summarizeMuscles } from './muscle-summary'
import { countDates, getPeriodRange, midnight, selectSessions } from './period'
import type { TPeriod } from './period'
import { PeriodSelector } from './period-selector'
import { Reports } from './reports'
import { getReport } from './weekly-stats'

import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const Stats = () => {
  const { t, i18n } = useTranslation()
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
  const range = useMemo(() => getPeriodRange(period, today), [period, today])
  const report = useMemo(
    () => getReport(selectSessions(sessions, range), describedExercises, i18n.language),
    [sessions, range, describedExercises, i18n.language],
  )

  const summaries = useMemo(() => summarizeMuscles(report, range), [report, range])
  const [reports, setReports] = useState(false)
  useFocusEffect(
    useCallback(() => {
      if (!reports) return
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        setReports(false)
        return true
      })
      return () => sub.remove()
    }, [reports]),
  )
  const selector = <PeriodSelector today={today} period={period} onChange={setPeriod} />
  const toggle = (
    <Pressable
      accessibilityRole="button"
      className="min-h-[48px] justify-center rounded-[14px] bg-surface-menu px-3 active:opacity-70"
      onPress={() => {
        Keyboard.dismiss()
        setReports(!reports)
      }}
    >
      <Text className="text-center font-semibold text-content-primary">{t(reports ? 'action.back' : 'progress.reports')}</Text>
    </Pressable>
  )
  return (
    <>
      <View className={reports ? 'hidden' : 'flex-1'}>
        <MuscleOverview
          showMap={!!range && countDates(range) === 7}
          summaries={summaries}
          selector={reports ? null : selector}
          reports={reports ? null : toggle}
          empty={!report.count}
        />
      </View>
      {reports && (
        <Reports
          report={report}
          header={
            <>
              {toggle}
              {selector}
            </>
          }
        />
      )}
    </>
  )
}
