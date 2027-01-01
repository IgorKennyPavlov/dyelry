import { uuid } from 'expo-modules-core'
import { useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList } from 'react-native'

import { AddOptions } from '../add-options'
import { RecentResults } from '../recent-results'
import { useWorkoutNavigation, useSessionNavigation } from '../use-workout-navigation'
import { useWorkoutBrowse } from '../workout-browse-provider'
import { setHistory, nextSet, type IHistoryRow } from './set-history'
import { SetListItem } from './set-list-item'
import { WorkoutDetail } from '../workout-detail/workout-detail'
import { WorkoutPanes } from '../workout-panes'
import { WorkoutSearch } from '../workout-search'

import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { TrackingModes } from '@/shared/constants'
import { configuration } from '@/shared/movements'
import { inSequence } from '@/shared/sequences'
import type { ISessionProps, IExerciseProps } from '@/shared/types'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

interface IExerciseViewProps {
  sessionID: string
  exerciseID: string
  isTemplate?: boolean
  selectedID?: string
}

export const ExerciseDetail = ({ sessionID, exerciseID, isTemplate, selectedID }: IExerciseViewProps) => {
  const navigation = useSessionNavigation()
  const { t } = useTranslation()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSet } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])
  const unilateral = useExerciseDataStore((state) => !!targetExercise && !!configuration(state.exerciseData, targetExercise.title)?.unilateral)
  const isTimed = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) =>
    targetExercise ? configuration(exercises, targetExercise.title)?.trackingMode === TrackingModes.Time : false,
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
    const seq = targetSession && inSequence(targetSession, params)
    if (!isTemplate && seq && !row.set.end) {
      navigation.push('RunSequence', { sessionID, sequenceID: seq.id })
      return
    }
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
  const [show, menu] = useState(false)
  const workoutNav = useWorkoutNavigation()
  const content = (
    <>
      {(rows.length > 10 || !!query) && <WorkoutSearch query={query} onChange={setQuery} label={t('workout.filter')} />}
      <FlatList
        {...listProps}
        keyboardShouldPersistTaps="handled"
        data={matches}
        ListHeaderComponent={
          <>
            {!!targetExercise?.guidance && <Text className="px-4 py-3 text-base text-content-primary">{targetExercise.guidance}</Text>}
            {!isTemplate && !selectedID && targetExercise && next?.status !== 'running' && <RecentResults title={targetExercise.title} />}
          </>
        }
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
      {show && (
        <DetailsSheet title={t('plan.more')} close={() => menu(false)}>
          <ActionButton
            icon="trending-down-outline"
            title={t('drop.add')}
            rounded
            onPress={() => {
              menu(false)
              workoutNav.push('DropEditor', { sessionID, exerciseID })
            }}
          />
        </DetailsSheet>
      )}
      {!selectedID && isTemplate && <AddOptions expanded={show} title={action} add={createSet} options={() => menu(true)} />}
      {!selectedID && !isTemplate && (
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
      <WorkoutPanes parent={<WorkoutDetail sessionID={sessionID} isTemplate={isTemplate} selectedID={exerciseID} />}>{content}</WorkoutPanes>
    </>
  )
}
