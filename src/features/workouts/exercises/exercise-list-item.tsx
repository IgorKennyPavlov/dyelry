import MCI from '@expo/vector-icons/MaterialCommunityIcons'
import { useRouter } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable, View } from 'react-native'

import { achievedRate } from './achieved-rate'

import { TrackingModes } from '@/global/constants'
import { getIntervalSeconds } from '@/global/helpers'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { IExerciseProps } from '@/global/types'
import { EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'

type TExerciseListItemContext = { selected: boolean; inPane: boolean; sessionID: string; isTemplate?: boolean }

type TExerciseListItemProps = ListRenderItemInfo<IExerciseProps> & TExerciseListItemContext

export const ExerciseListItem = (props: TExerciseListItemProps) => {
  const { item: targetExercise, sessionID, isTemplate, selected, inPane } = props
  const router = useRouter()
  const { t } = useTranslation()
  const { title } = targetExercise
  const isTimed = useExerciseDataStore(
    ({ [EXERCISE_DATA]: exercises }) => Object.hasOwn(exercises, title) && exercises[title].trackingMode === TrackingModes.Time,
  )

  const duration = useMemo(() => {
    if (!targetExercise) return 0

    const starts = targetExercise.sets?.flatMap((set) => (set.start ? [Number(set.start)] : [])) ?? []
    if (!starts.length) return 0
    const start = new Date(Math.min(...starts))
    const end = new Date(Math.max(...(targetExercise.sets ?? []).map((set) => Number(set.end ?? (set.start ? Date.now() : 0)))))

    return Math.round(getIntervalSeconds(end, start) / 60) || 1
  }, [targetExercise])

  const kgPerMin = useMemo(() => {
    if (isTimed || !duration) return '--'

    return achievedRate(targetExercise.sets ?? [], duration) ?? '--'
  }, [duration, isTimed, targetExercise])

  const openExercise = useCallback(() => {
    if (selected) return
    const navigate = inPane ? router.replace : router.push
    navigate({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
      params: { sessionID, exerciseID: targetExercise.id },
    })
  }, [selected, inPane, router, targetExercise.id, isTemplate, sessionID])

  const editExercise = useCallback(() => {
    router.push({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/editor`,
      params: { sessionID, exerciseID: targetExercise.id },
    })
  }, [router, targetExercise.id, isTemplate, sessionID])

  const summary = isTemplate
    ? t('workout.count', { count: targetExercise.sets?.length ?? 0 })
    : [duration && `~${duration} ${t('min')}`, kgPerMin !== '--' && `${kgPerMin} ${t('list.exercise.kgPerMin')}`].filter(Boolean).join(' · ')
  return (
    <View className={selected ? `${listItemClasses.plaqueLayout} border-field-checked bg-surface-autocomplete` : listItemClasses.plaque}>
      <Pressable
        accessibilityState={{ selected }}
        accessibilityRole="button"
        className="flex-1 min-h-[48px] justify-center pr-2 active:opacity-60"
        onPress={openExercise}
      >
        <Text className="text-content-primary text-lg font-bold">{title}</Text>
        {!!targetExercise.comment && <Text className="text-content-primary">{targetExercise.comment}</Text>}
        {!!summary && <Text className="text-content-primary tabular-nums">{summary}</Text>}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('workout.edit', { title })}
        className="w-[48px] min-h-[48px] justify-center items-center active:opacity-60"
        onPress={editExercise}
      >
        <MCI name="pencil-circle-outline" size={32} className="!text-icon-affordance" />
      </Pressable>
    </View>
  )
}
