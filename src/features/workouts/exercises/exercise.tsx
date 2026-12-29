import { uuid } from 'expo-modules-core'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList } from 'react-native'

import { Session } from '../session'
import { useSessionNavigation } from '../use-workout-navigation'
import { useWorkoutBrowse } from '../workout-browse-provider'
import { WorkoutPanes } from '../workout-panes'
import { SetListItem } from './set-list-item'
import { WorkoutSearch } from '../workout-search'
import { setHistory, nextSet, type IHistoryRow } from './set-history'

import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/components/action-button'
import { TrackingModes } from '@/global/constants'
import type { ISessionProps, IExerciseProps } from '@/global/types'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface IExerciseViewProps {
  sessionID: string
  exerciseID: string
  isTemplate?: boolean
  selectedID?: string
}

export const Exercise = ({ sessionID, exerciseID, isTemplate, selectedID }: IExerciseViewProps) => {
  const navigation = useSessionNavigation()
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

  useScreenTitle(selectedID ? undefined : targetExercise?.title)
  const createSet = useCallback(() => {
    if (!isTemplate) {
      navigation.push('SetTimer', { sessionID, exerciseID })
      return
    }

    const id = uuid.v4()
    if (addSet(sessionID, exerciseID, { id }) !== 'success' || !unilateral) return
    navigation.push('EditSet', { sessionID, exerciseID, setID: id })
  }, [navigation, addSet, exerciseID, isTemplate, sessionID, unilateral])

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
    const params = { sessionID, exerciseID, setID: row.set.id }
    const screen = !isTemplate && !row.set.end ? 'SetTimer' : 'EditSet'
    if (selectedID) navigation.replace(screen, params)
    else navigation.push(screen, params)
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
          icon={!next ? 'add' : next.status === 'details' ? 'edit' : 'play'}
          onPress={() => (next ? open(next) : createSet())}
        />
      )}
    </>
  )
  if (selectedID) return content
  return (
    <>
      <WorkoutPanes parent={<Session sessionID={sessionID} isTemplate={isTemplate} selectedID={exerciseID} />}>{content}</WorkoutPanes>
    </>
  )
}
