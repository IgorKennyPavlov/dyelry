import { uuid } from 'expo-modules-core'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList } from 'react-native'

import { Session } from '../session'
import { useWorkoutBrowse } from '../workout-browse-provider'
import { WorkoutPanes } from '../workout-panes'
import { WORKOUT_DETAIL_ROUTE } from '../workout-routes'
import { SetListItem } from './set-list-item'
import { WorkoutSearch } from '../workout-search'
import { setHistory, nextSet, type IHistoryRow } from './set-history'

import { ActionButton } from '@/components/action-button'
import { TrackingModes } from '@/global/constants'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import type { ISessionProps, IExerciseProps } from '@/global/types'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface IExerciseViewProps {
  isTemplate?: boolean
  selectedID?: string
}

type TExerciseParams = {
  sessionID: string
  exerciseID: string
}

export const Exercise = ({ isTemplate, selectedID }: IExerciseViewProps) => {
  const params = useLocalSearchParams<TExerciseParams>()
  const { sessionID, exerciseID } = params
  const router = useRouter()
  const { t } = useTranslation()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSet } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])
  const unilateral = useExerciseDataStore((state) => !!targetExercise && !!state.exerciseData[targetExercise.title]?.unilateral)
  const isTimed = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) =>
    targetExercise && Object.hasOwn(exercises, targetExercise.title) ? exercises[targetExercise.title].trackingMode === TrackingModes.Time : false,
  )

  const closeToSession = useCallback(
    () => router.dismissTo({ pathname: isTemplate ? '/template/[sessionID]' : '/session/[sessionID]', params: { sessionID } }),
    [router, isTemplate, sessionID],
  )
  const headerLeft = useOwnerBack(closeToSession, { name: WORKOUT_DETAIL_ROUTE, params: { sessionID } }, !selectedID)

  const createSet = useCallback(() => {
    if (!isTemplate) {
      router.push({
        pathname: `/session/[sessionID]/exercise/[exerciseID]/set/timer`,
        params: { sessionID, exerciseID },
      })
      return
    }

    const id = uuid.v4()
    if (addSet(sessionID, exerciseID, { id }) !== 'success' || !unilateral) return
    router.push({
      pathname: `/template/[sessionID]/exercise/[exerciseID]/set/[setID]`,
      params: { sessionID, exerciseID, setID: id },
    })
  }, [router, addSet, exerciseID, isTemplate, sessionID, unilateral])

  const { query, setQuery, listProps } = useWorkoutBrowse<IHistoryRow>(sessionID, exerciseID)
  const rows = useMemo(
    () => setHistory(targetSession, exerciseID, !!isTemplate, isTimed, sessions),
    [sessions, targetSession, exerciseID, isTemplate, isTimed],
  )
  const next = isTemplate ? undefined : nextSet(rows)
  const search = query.trim().toLowerCase().replace(/^#/, '')
  const matches = rows.filter((row) => String(row.number).includes(search) || t(`workout.${row.status}`).toLowerCase().includes(search))
  const open = (row: IHistoryRow) => {
    if (selectedID === row.set.id) return
    const navigate = selectedID ? router.replace : router.push
    const params = { sessionID, exerciseID, setID: row.set.id }
    if (!isTemplate && !row.set.end) {
      navigate({ pathname: '/session/[sessionID]/exercise/[exerciseID]/set/timer', params })
      return
    }
    navigate({
      pathname: isTemplate ? '/template/[sessionID]/exercise/[exerciseID]/set/[setID]' : '/session/[sessionID]/exercise/[exerciseID]/set/[setID]',
      params,
    })
  }
  const action =
    next?.status === 'running'
      ? t('workout.resume')
      : next?.status === 'details'
        ? t('workout.details')
        : next
          ? t('workout.start', { number: next.number })
          : t('action.addSet')
  const content = (
    <>
      {(rows.length > 10 || !!query) && <WorkoutSearch query={query} onChange={setQuery} label={t('workout.filter')} />}
      <FlatList
        {...listProps}
        keyboardShouldPersistTaps="handled"
        data={matches}
        keyExtractor={(row) => row.set.id}
        ListEmptyComponent={
          <Text className="p-6 text-center text-lg text-content-primary">{t(rows.length ? 'workout.none' : 'list.set.empty.title')}</Text>
        }
        renderItem={({ item }) => (
          <SetListItem
            session={targetSession}
            exerciseID={exerciseID}
            selected={selectedID === item.set.id}
            row={item}
            isTimed={isTimed}
            open={open}
          />
        )}
      />
      {!selectedID && (
        <ActionButton
          title={action}
          icon={!next ? 'add' : next.status === 'details' ? 'create-outline' : 'play'}
          onPress={() => (next ? open(next) : createSet())}
        />
      )}
    </>
  )
  if (selectedID) return content
  return (
    <>
      <Stack.Screen options={{ headerLeft, title: targetExercise?.title }} />
      <WorkoutPanes parent={<Session isTemplate={isTemplate} selectedID={exerciseID} />}>{content}</WorkoutPanes>
    </>
  )
}
