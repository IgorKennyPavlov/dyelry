import MCI from '@expo/vector-icons/MaterialCommunityIcons'
import { router } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable, type GestureResponderEvent } from 'react-native'

import { TrackingModes } from '@/global/constants'
import { getIntervalSeconds, getExerciseInterval } from '@/global/helpers'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { IExerciseProps } from '@/global/types'
import { EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'

type TExerciseListItemContext = {
  sessionID: string
  isTemplate?: boolean
}

type TExerciseListItemProps = ListRenderItemInfo<IExerciseProps> & TExerciseListItemContext

export const ExerciseListItem = (props: TExerciseListItemProps) => {
  const { item: targetExercise, sessionID, isTemplate } = props
  const { t } = useTranslation()
  const { title } = targetExercise
  const isTimed = useExerciseDataStore(
    ({ [EXERCISE_DATA]: exercises }) => Object.hasOwn(exercises, title) && exercises[title].trackingMode === TrackingModes.Time,
  )

  const duration = useMemo(() => {
    if (!targetExercise) return 0

    const [start, end] = getExerciseInterval(targetExercise)

    if (!start) return 0

    const tillTime = end || new Date()
    return Math.round(getIntervalSeconds(tillTime, start) / 60) || 1
  }, [targetExercise])

  const kgPerMin = useMemo(() => {
    if (isTimed || !duration) return '--'

    const sets = targetExercise.sets || []
    const weightSum = sets.reduce((acc, cur) => acc + (cur.weight || 0) * (cur.reps || 0), 0)

    if (!weightSum) return '--'

    return Math.round(weightSum / duration)
  }, [duration, isTimed, targetExercise])

  const openExercise = useCallback(() => {
    router.push({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
      params: { sessionID, exerciseID: targetExercise.id },
    })
  }, [targetExercise.id, isTemplate, sessionID])

  const editExercise = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      router.push({
        pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/editor`,
        params: { sessionID, exerciseID: targetExercise.id },
      })
    },
    [targetExercise.id, isTemplate, sessionID],
  )

  return (
    <Pressable className={listItemClasses.plaque} onPress={openExercise}>
      <Text className="text-content-primary flex-1 pr-1">{targetExercise.title}</Text>
      <Text className="text-content-primary w-[26%]">{`~${duration} ${t('min')}`}</Text>
      <Text className="text-content-primary w-[21%]">{kgPerMin}</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('action.edit')}
        className="w-[48px] min-h-[48px] justify-center items-center active:opacity-60"
        onPress={editExercise}
      >
        <MCI name="pencil-circle-outline" size={32} className="!text-icon-affordance" />
      </Pressable>
    </Pressable>
  )
}
