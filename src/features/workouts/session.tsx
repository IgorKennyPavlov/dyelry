import { useLocalSearchParams, router, Stack } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, FlatList, type ListRenderItemInfo } from 'react-native'

import { ExerciseListItem } from './exercises/exercise-list-item'

import { ActionButton } from '@/components/action-button'
import { getSessionTitle } from '@/global/helpers'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps, IExerciseProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ISessionViewProps {
  isTemplate?: boolean
}

type TSessionParams = { sessionID: string }

export const Session = ({ isTemplate }: ISessionViewProps) => {
  const { t } = useTranslation()
  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]

  const params = useLocalSearchParams<TSessionParams>()
  const { sessionID } = params

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const listPath = isTemplate ? '/template' : '/session'
  const closeToList = useCallback(() => router.dismissTo(listPath), [listPath])
  const headerLeft = useOwnerBack(closeToList, { name: 'index' })

  const addExercise = useCallback(() => {
    router.push({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/editor`,
      params: { sessionID },
    })
  }, [sessionID, isTemplate])

  const title = useMemo(() => getSessionTitle(targetSession, isTemplate), [targetSession, isTemplate])

  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />

      {targetSession?.exercises?.length ? (
        <View className="pb-[76px]">
          <View className={listItemClasses.header}>
            <Text className="text-content-primary w-[40%]">{t('list.exercise.title').toUpperCase()}</Text>
            <Text className="text-content-primary w-[30%]">{t('list.exercise.duration').toUpperCase()}</Text>
            <Text className="text-content-primary w-[20%]">{t('list.exercise.kgPerMin').toUpperCase()}</Text>
          </View>

          <FlatList
            data={targetSession.exercises}
            renderItem={(props: ListRenderItemInfo<IExerciseProps>) => <ExerciseListItem sessionID={sessionID} isTemplate={isTemplate} {...props} />}
          />
        </View>
      ) : (
        <View className="h-[200px] justify-center items-center">
          <Text className="text-content-primary">{t('list.exercise.empty.title')}</Text>
        </View>
      )}

      <View className="absolute bottom-0 w-full">
        <ActionButton title={t('action.addExercise')} tone="positive" onPress={addExercise} />
      </View>
    </>
  )
}
