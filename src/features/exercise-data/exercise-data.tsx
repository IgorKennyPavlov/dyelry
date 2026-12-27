import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, FlatList, type ListRenderItemInfo } from 'react-native'

import { type IExerciseDataListItemProps, ExerciseDataListItem } from './exercise-data-list-item'

import { getUniqueExerciseTitles } from '@/global/helpers'
import { useAllSessionData } from '@/global/hooks/use-all-session-data'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import { EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'

export const ExerciseData = () => {
  const { t } = useTranslation()
  const allSessions = useAllSessionData()
  const { [EXERCISE_DATA]: exercises } = useExerciseDataStore()

  const uniqueExerciseTitles = useMemo(() => {
    return getUniqueExerciseTitles(allSessions)
      .map((title) => ({ title, isDescribed: !!exercises[title] }))
      .sort((a, b) => {
        const notDescribed = Number(a.isDescribed) - Number(b.isDescribed)
        if (notDescribed) return notDescribed
        return a.title < b.title ? -1 : 1
      })
  }, [allSessions, exercises])

  return (
    <View className="flex-1">
      {uniqueExerciseTitles?.length ? (
        <View className="flex-1">
          <View className={listItemClasses.header}>
            <Text className="text-content-primary w-[75%]">{t('list.exerciseData.title').toUpperCase()}</Text>
            <Text className="text-content-primary w-[25%] text-right">{t('list.exerciseData.description').toUpperCase()}</Text>
          </View>

          <FlatList
            data={uniqueExerciseTitles}
            renderItem={(props: ListRenderItemInfo<IExerciseDataListItemProps>) => <ExerciseDataListItem {...props} />}
          />
        </View>
      ) : (
        <View className="h-[200px] justify-center items-center">
          <Text className="text-content-primary">No sessions recorded</Text>
        </View>
      )}
    </View>
  )
}
