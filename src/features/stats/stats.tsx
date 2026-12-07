import { useTranslation } from 'react-i18next'
import { Text, View, FlatList } from 'react-native'

import { StatsListItem } from './stats-list-item'
import { getWeeklyStats } from './weekly-stats'

import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const Stats = () => {
  const { t } = useTranslation()
  const sessions = useSessionsStore(({ [SESSIONS]: sessions }) => sessions)
  const describedExercises = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) => exercises)
  const stats = getWeeklyStats(sessions, describedExercises)

  return stats ? (
    <FlatList
      className="flex-1 px-3 pt-3"
      data={stats}
      keyExtractor={({ muscle }) => muscle}
      renderItem={({ item }) => <StatsListItem item={item} />}
    />
  ) : (
    <View className="h-[200px] justify-center items-center gap-3">
      <Text className="text-content-primary">{t('list.stats.empty.title')}</Text>
      <Text className="text-content-primary">{t('list.stats.empty.text')}</Text>
    </View>
  )
}
