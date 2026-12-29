import { useNavigation, type StaticParamList } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import type { ExercisesStack } from '@/app/library/exercises/exercises-stack'
import type { TMovement } from '@/features/library/catalog'
import { MusclesReadable, TrackingModes } from '@/global/constants'
import { listItemClasses } from '@/global/styles/list-item-common-styles'

export const ExerciseDataListItem = ({ title, muscles, mode, unilateral }: TMovement) => {
  const navigation = useNavigation<NativeStackNavigationProp<StaticParamList<typeof ExercisesStack>>>()
  const { t } = useTranslation()
  return (
    <Pressable
      accessibilityRole="button"
      className={listItemClasses.plaque}
      onPress={() => navigation.push('ExerciseData', { exerciseTitle: title })}
    >
      <View className="flex-1">
        <Text className="text-lg font-bold text-content-primary">{title}</Text>
        <Text className="text-base text-content-primary">
          {[
            t(mode === TrackingModes.Time ? 'tracking.time' : 'tracking.reps'),
            unilateral ? t('label.unilateral') : null,
            muscles.length ? muscles.map((key) => t(MusclesReadable.get(key)!)).join(', ') : t('library.missing'),
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>
    </Pressable>
  )
}
