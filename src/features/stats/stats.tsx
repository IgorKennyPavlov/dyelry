import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, Text, View, FlatList } from 'react-native'

import { getPeriodRange, midnight, selectSessions } from './period'
import type { TPeriod } from './period'
import { PeriodSelector } from './period-selector'
import { StatsListItem } from './stats-list-item'
import { getStats } from './weekly-stats'

import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const Stats = () => {
  const { t } = useTranslation()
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
  const stats = getStats(selectSessions(sessions, getPeriodRange(period, today)), describedExercises)

  return (
    <FlatList
      className="flex-1 px-3 pt-3"
      ListHeaderComponent={<PeriodSelector period={period} today={today} onChange={setPeriod} />}
      data={stats ?? []}
      keyExtractor={({ muscle }) => muscle}
      renderItem={({ item }) => <StatsListItem item={item} />}
      ListEmptyComponent={
        <View className="h-[200px] justify-center items-center gap-3">
          <Text className="text-content-primary">{t('list.stats.empty.title')}</Text>
          <Text className="text-content-primary">{t('list.stats.empty.text')}</Text>
        </View>
      }
    />
  )
}
