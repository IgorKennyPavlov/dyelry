import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable, View } from 'react-native'

import { achievedRate } from './achieved-rate'
import { useWorkoutNavigation } from '../use-workout-navigation'

import { LoadWarning } from '@/app/components/load-warning'
import { ActionIcon } from '@/shared/components/action-icon'
import { TrackingModes } from '@/shared/constants'
import { getIntervalSeconds } from '@/shared/helpers'
import { loadIssues } from '@/shared/load-issues'
import { configuration } from '@/shared/movements'
import { listItemClasses } from '@/shared/styles/list-item-common-styles'
import type { IExerciseProps } from '@/shared/types'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'

type TExerciseListItemContext = { selected: boolean; inPane: boolean; sessionID: string; isTemplate?: boolean }

type TExerciseListItemProps = ListRenderItemInfo<IExerciseProps> & TExerciseListItemContext

export const ExerciseListItem = (props: TExerciseListItemProps) => {
  const { item: targetExercise, sessionID, isTemplate, selected, inPane } = props
  const navigation = useWorkoutNavigation()
  const { t } = useTranslation()
  const { title } = targetExercise
  const settings = useExerciseDataStore((state) => state.exerciseData)
  const rate = configuration(settings, title)?.bodyWeightRate
  const session = useSessionsStore((state) => (isTemplate ? undefined : state.sessions.find((item) => item.id === sessionID)))
  const issues = useMemo(
    () => (session ? loadIssues([session], settings, { exerciseID: targetExercise.id }) : []),
    [session, settings, targetExercise.id],
  )
  const isTimed = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) => configuration(exercises, title)?.trackingMode === TrackingModes.Time)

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

    return achievedRate(targetExercise.sets ?? [], duration, rate) ?? '--'
  }, [duration, isTimed, targetExercise, rate])

  const openExercise = useCallback(() => {
    if (selected) return
    const params = { sessionID, exerciseID: targetExercise.id }
    if (inPane) navigation.replace('Exercise', params)
    else navigation.push('Exercise', params)
  }, [selected, inPane, navigation, targetExercise.id, sessionID])

  const editExercise = useCallback(() => {
    const params = { sessionID, exerciseID: targetExercise.id }
    if (inPane) navigation.replace('EditExercise', params)
    else navigation.push('EditExercise', params)
  }, [inPane, navigation, targetExercise.id, sessionID])

  const summary = isTemplate
    ? t('workout.count', { count: targetExercise.sets?.length ?? 0 })
    : [duration && `~${duration} ${t('min')}`, kgPerMin !== '--' && `${kgPerMin} ${t('list.exercise.kgPerMin')}`].filter(Boolean).join(' · ')
  return (
    <View
      className={
        issues.length
          ? `${listItemClasses.plaqueLayout} border-action-danger`
          : selected
            ? `${listItemClasses.plaqueLayout} border-field-checked bg-surface-autocomplete`
            : listItemClasses.plaque
      }
    >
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
      <LoadWarning issues={issues} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('workout.edit', { title })}
        className="w-[48px] min-h-[48px] justify-center items-center active:opacity-60"
        onPress={editExercise}
      >
        <ActionIcon name="edit" />
      </Pressable>
    </View>
  )
}
