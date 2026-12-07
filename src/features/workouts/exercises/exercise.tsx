import { uuid } from 'expo-modules-core'
import { Stack, useLocalSearchParams, router } from 'expo-router'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList, View, type ListRenderItemInfo } from 'react-native'

import { WORKOUT_DETAIL_ROUTE } from '../workout-routes'
import { SetListItem } from './set-list-item'

import { ActionButton } from '@/components/action-button'
import { TrackingModes } from '@/global/constants'
import { getExerciseInterval } from '@/global/helpers'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps, IExerciseProps, ISetProps } from '@/global/types'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface IExerciseViewProps {
  isTemplate?: boolean
}

type TExerciseParams = {
  sessionID: string
  exerciseID: string
}

export const Exercise = ({ isTemplate }: IExerciseViewProps) => {
  const params = useLocalSearchParams<TExerciseParams>()
  const { sessionID, exerciseID } = params
  const { t } = useTranslation()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSet } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])
  const isTimed = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) =>
    targetExercise && Object.hasOwn(exercises, targetExercise.title) ? exercises[targetExercise.title].trackingMode === TrackingModes.Time : false,
  )
  const isTimedTemplate = isTimed && isTemplate

  const closeToSession = useCallback(
    () => router.dismissTo({ pathname: isTemplate ? '/template/[sessionID]' : '/session/[sessionID]', params: { sessionID } }),
    [isTemplate, sessionID],
  )
  const headerLeft = useOwnerBack(closeToSession, { name: WORKOUT_DETAIL_ROUTE, params: { sessionID } })

  const createSet = useCallback(() => {
    if (!isTemplate) {
      router.push({
        pathname: `/session/[sessionID]/exercise/[exerciseID]/set/timer`,
        params: { sessionID, exerciseID },
      })
      return
    }

    const id = uuid.v4()
    if (addSet(sessionID, exerciseID, { id }) !== 'success') return
    router.push({
      pathname: `/template/[sessionID]/exercise/[exerciseID]/set/[setID]`,
      params: { sessionID, exerciseID, setID: id },
    })
  }, [addSet, exerciseID, isTemplate, sessionID])

  const showAddBtn = useMemo(
    () => isTemplate || !targetExercise?.sets?.length || !!getExerciseInterval(targetExercise)[1],
    [targetExercise, isTemplate],
  )

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft,
          title: (isTemplate ? '*' : '') + targetExercise?.title,
        }}
      />

      {targetExercise?.sets?.length ? (
        <View className={showAddBtn ? 'pb-[76px]' : 'pb-[40px]'}>
          <View className={listItemClasses.header}>
            <Text className={`text-content-primary ${isTimed ? 'w-[25%]' : 'w-[15%]'}`}>{t('list.set.weight').toUpperCase()}</Text>
            {!isTimed && <Text className="text-content-primary w-[15%]">{t('list.set.reps').toUpperCase()}</Text>}
            {!isTimedTemplate && (
              <Text className={`text-content-primary ${isTimed ? 'w-[25%]' : 'w-[20%]'}`}>{t('list.set.duration').toUpperCase()}</Text>
            )}
            <Text className={`text-content-primary ${isTimedTemplate ? 'w-[75%]' : 'w-[30%]'}`}>{t('list.set.feels').toUpperCase()}</Text>
            {!isTimedTemplate && <Text className="text-content-primary w-[20%]">{t('list.set.rest').toUpperCase()}</Text>}
          </View>

          <FlatList
            data={targetExercise.sets}
            renderItem={(props: ListRenderItemInfo<ISetProps>) => (
              <SetListItem sessionID={sessionID} exerciseID={exerciseID} isTemplate={isTemplate} isTimed={isTimed} {...props} />
            )}
          />
        </View>
      ) : (
        <View className="h-[200px] justify-center items-center">
          <Text className="text-content-primary">{t('list.set.empty.title')}</Text>
        </View>
      )}

      {showAddBtn && (
        <View className="absolute bottom-0 w-full">
          <ActionButton title={t('action.addSet')} tone="positive" onPress={createSet} />
        </View>
      )}
    </>
  )
}
