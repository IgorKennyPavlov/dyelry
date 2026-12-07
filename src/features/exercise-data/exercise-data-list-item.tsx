import AntDesign from '@expo/vector-icons/AntDesign'
import { router } from 'expo-router'
import { useCallback } from 'react'
import { Text, type ListRenderItemInfo, Pressable, View } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { listItemClasses } from '@/global/styles/list-item-common-styles'

export interface IExerciseDataListItemProps {
  title: string
  isDescribed: boolean
}

export const ExerciseDataListItem = (props: ListRenderItemInfo<IExerciseDataListItemProps>) => {
  const { colors } = useAppAppearance()
  const { title, isDescribed } = props.item

  const editExerciseData = useCallback(() => {
    router.push({
      pathname: '/exercise-data/[exerciseTitle]',
      params: { exerciseTitle: title },
    })
  }, [title])

  return (
    <Pressable className={listItemClasses.plaque} onPress={editExerciseData}>
      <Text className="text-content-primary w-[75%]" numberOfLines={2}>
        {title}
      </Text>
      <View className="w-[25%] items-end">
        <AntDesign name={isDescribed ? 'check-square' : 'close-square'} size={24} color={colors.icon.indicator} />
      </View>
    </Pressable>
  )
}
