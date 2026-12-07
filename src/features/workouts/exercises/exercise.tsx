import { uuid } from 'expo-modules-core'
import { Stack, useLocalSearchParams, router } from 'expo-router'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList, View, type ListRenderItemInfo } from 'react-native'

import { WORKOUT_DETAIL_ROUTE } from '../workout-routes'
import { SetListItem } from './set-list-item'

import { ActionButton } from '@/components/action-button'
import { getExerciseInterval } from '@/global/helpers'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps, IExerciseProps, ISetProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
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

  const listOffset = useMemo(() => (showAddBtn ? 76 : 40), [showAddBtn])

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft,
          title: (isTemplate ? '*' : '') + targetExercise?.title,
        }}
      />

      {targetExercise?.sets?.length ? (
        <View style={{ paddingBottom: listOffset }}>
          <View className={listItemClasses.header}>
            <Text className="text-content-primary w-[15%]">{t('list.set.weight').toUpperCase()}</Text>
            <Text className="text-content-primary w-[15%]">{t('list.set.reps').toUpperCase()}</Text>
            <Text className="text-content-primary w-[20%]">{t('list.set.duration').toUpperCase()}</Text>
            <Text className="text-content-primary w-[30%]">{t('list.set.feels').toUpperCase()}</Text>
            <Text className="text-content-primary w-[20%]">{t('list.set.rest').toUpperCase()}</Text>
          </View>

          <FlatList
            data={targetExercise.sets}
            renderItem={(props: ListRenderItemInfo<ISetProps>) => (
              <SetListItem sessionID={sessionID} exerciseID={exerciseID} isTemplate={isTemplate} {...props} />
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
