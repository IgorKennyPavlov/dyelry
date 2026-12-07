import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, FlatList } from 'react-native'

import { StatsListItem } from './stats-list-item'
import { getWeeklyStats } from './weekly-stats'

import { MusclesReadable } from '@/global/constants'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const Stats = () => {
  const { t } = useTranslation()
  const { [SESSIONS]: sessions } = useSessionsStore()
  const { [EXERCISE_DATA]: describedExercises } = useExerciseDataStore()

  const stats = useMemo(
    () =>
      getWeeklyStats(sessions, describedExercises)?.map(({ muscle, sets, weight }) => ({
        title: t(MusclesReadable.get(muscle) ?? ''),
        sets,
        weight,
      })),
    [sessions, describedExercises, t],
  )

  return (
    <>
      <View className="flex-1 mb-10">
        {stats ? (
          <View>
            <View className={listItemClasses.header}>
              <Text className="text-content-primary w-[50%]">{t('list.stats.muscle').toUpperCase()}</Text>
              <Text className="text-content-primary w-[25%]">{t('list.stats.sets').toUpperCase()}</Text>
              <Text className="text-content-primary w-[25%]">{t('list.stats.kg').toUpperCase()}</Text>
            </View>
            <FlatList data={stats} renderItem={(props) => <StatsListItem {...props} />} />
          </View>
        ) : (
          <View className="h-[200px] justify-center items-center gap-3">
            <Text className="text-content-primary">{t('list.stats.empty.title')}</Text>
            <Text className="text-content-primary">{t('list.stats.empty.text')}</Text>
          </View>
        )}
      </View>
    </>
  )
}
