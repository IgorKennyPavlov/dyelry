import { useLocalSearchParams, useRouter, Stack } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList, type ListRenderItemInfo } from 'react-native'

import { ExerciseListItem } from './exercises/exercise-list-item'
import { SessionList } from './session/session-list'
import { useWorkoutBrowse } from './workout-browse-provider'
import { WorkoutPanes } from './workout-panes'
import { WorkoutSearch } from './workout-search'

import { ActionButton } from '@/components/action-button'
import { getSessionTitle } from '@/global/helpers'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import type { ISessionProps, IExerciseProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ISessionViewProps {
  isTemplate?: boolean
  selectedID?: string
}

type TSessionParams = { sessionID: string }

export const Session = ({ isTemplate, selectedID }: ISessionViewProps) => {
  const router = useRouter()
  const { t } = useTranslation()
  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]

  const params = useLocalSearchParams<TSessionParams>()
  const { sessionID } = params

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const listPath = isTemplate ? '/template' : '/session'
  const closeToList = useCallback(() => router.dismissTo(listPath), [router, listPath])
  const headerLeft = useOwnerBack(closeToList, { name: 'index' }, !selectedID)

  const addExercise = useCallback(() => {
    router.push({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/editor`,
      params: { sessionID },
    })
  }, [router, sessionID, isTemplate])

  const title = useMemo(() => getSessionTitle(targetSession, isTemplate), [targetSession, isTemplate])

  const { query, setQuery, listProps } = useWorkoutBrowse<IExerciseProps>(sessionID)
  const exercises = targetSession?.exercises ?? []
  const matching = exercises.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))
  const content = (
    <>
      {(exercises.length > 10 || !!query) && <WorkoutSearch label={t('workout.find')} query={query} onChange={setQuery} />}
      <FlatList
        {...listProps}
        keyboardShouldPersistTaps="handled"
        data={matching}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text className="p-6 text-center text-lg text-content-primary">{t(exercises.length ? 'workout.none' : 'list.exercise.empty.title')}</Text>
        }
        renderItem={(props: ListRenderItemInfo<IExerciseProps>) => (
          <ExerciseListItem sessionID={sessionID} isTemplate={isTemplate} selected={selectedID === props.item.id} inPane={!!selectedID} {...props} />
        )}
      />
      {!selectedID && <ActionButton title={t('action.addExercise')} tone="positive" onPress={addExercise} />}
    </>
  )
  if (selectedID) return content
  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />
      <WorkoutPanes parent={!isTemplate && <SessionList selectedID={sessionID} />}>{content}</WorkoutPanes>
    </>
  )
}
