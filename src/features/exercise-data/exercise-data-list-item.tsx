import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, Text } from 'react-native'

import type { TMovement } from '@/features/library/catalog'
import { MusclesReadable, TrackingModes } from '@/global/constants'
import { listItemClasses } from '@/global/styles/list-item-common-styles'

export const ExerciseDataListItem = ({ title, muscles, mode, unilateral }: TMovement) => {
  const { t } = useTranslation()
  return (
    <Pressable
      accessibilityRole="button"
      className={`${listItemClasses.plaqueLayout} border-outline-row flex-col items-start`}
      onPress={() => router.push({ pathname: '/exercise-data/[exerciseTitle]', params: { exerciseTitle: title } })}
    >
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
    </Pressable>
  )
}
