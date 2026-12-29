import { useFocusEffect } from '@react-navigation/native'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, View, Text, Pressable, Keyboard, BackHandler } from 'react-native'

import { TrainingRoot } from '@/components/training-root'
import { MuscleOverview } from '@/features/stats/muscle-overview'
import { summarizeMuscles } from '@/features/stats/muscle-summary'
import { getPeriodRange, isComparisonPeriod, midnight, selectSessions } from '@/features/stats/period'
import type { TPeriod } from '@/features/stats/period'
import { PeriodSelector } from '@/features/stats/period-selector'
import { Reports } from '@/features/stats/reports'
import { getReport } from '@/features/stats/weekly-stats'
import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const ProgressScreen = () => {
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
  const [exercises, setExercises] = useState(false)
  const [detail, setDetail] = useState(false)
  useFocusEffect(
    useCallback(() => {
      if (!detail) return
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        setDetail(false)
        return true
      })
      return () => sub.remove()
    }, [detail]),
  )
  const selector = <PeriodSelector today={today} period={period} onChange={setPeriod} />
  const header = (
    <>
      <View className="flex-row gap-1">
        {(['groups', 'movements'] as const).map((key) => {
          const chosen = exercises === (key === 'movements')
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen }}
              className={`flex-1 min-h-[48px] justify-center rounded-[14px] p-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
              onPress={() => {
                Keyboard.dismiss()
                setExercises(key === 'movements')
              }}
            >
              <Text className={`text-center font-semibold ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + key)}</Text>
            </Pressable>
          )
        })}
      </View>
      {selector}
    </>
  )
  return (
    <TrainingRoot titleKey="stats">
      <View className={exercises ? 'hidden' : 'flex-1'}>
        <MuscleOverview
          showMap={isComparisonPeriod(range)}
          range={range}
          sessions={sessions}
          exerciseData={describedExercises}
          summaries={summaries}
          selector={exercises ? null : header}
          periodControl={selector}
          report={report}
          detail={!exercises && detail}
          onDetail={setDetail}
        />
      </View>
      <View className={exercises ? 'flex-1' : 'hidden'}>
        <Reports
          sessions={sessions}
          range={range}
          exerciseData={describedExercises}
          periodControl={selector}
          report={report}
          header={exercises ? header : null}
          detail={exercises && detail}
          onDetail={setDetail}
        />
      </View>
    </TrainingRoot>
  )
}
