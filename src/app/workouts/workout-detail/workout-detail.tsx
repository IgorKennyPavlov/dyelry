import { uuid } from 'expo-modules-core'
import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, FlatList, type ListRenderItemInfo } from 'react-native'

import { AddOptions } from '../add-options'
import { appendTemplate } from '../copy-to-template'
import { TemplatePicker } from '../template-picker'
import { ExerciseListItem } from './exercise-list-item'
import { progress } from '../sequences/follow'
import { GroupHistory } from '../sequences/group-history'
import { useWorkoutNavigation, useSessionNavigation } from '../use-workout-navigation'
import { useWorkoutBrowse } from '../workout-browse-provider'
import { WorkoutPanes } from '../workout-panes'
import { WorkoutSearch } from '../workout-search'

import { SessionList } from '@/app/sessions/session-list/session-list'
import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { getSessionTitle } from '@/shared/helpers'
import type { ISessionProps, IExerciseProps } from '@/shared/types'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

interface ISessionViewProps {
  sessionID: string
  isTemplate?: boolean
  selectedID?: string
}

export const WorkoutDetail = ({ sessionID, isTemplate, selectedID }: ISessionViewProps) => {
  const settings = useExerciseDataStore((s) => s.exerciseData)
  const navigation = useWorkoutNavigation()
  const sessionsNav = useSessionNavigation()
  const { t } = useTranslation()
  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const addExercise = useCallback(() => navigation.push('EditExercise', { sessionID }), [navigation, sessionID])

  const title = useMemo(() => getSessionTitle(targetSession, isTemplate), [targetSession, isTemplate])

  useScreenTitle(selectedID ? undefined : title)
  const { query, setQuery, listProps } = useWorkoutBrowse<IExerciseProps>(sessionID)
  const exercises = targetSession?.exercises ?? []
  const matching = exercises.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))
  const [panel, setPanel] = useState<'menu' | 'insert'>()
  const close = () => setPanel(undefined)
  const content = (
    <>
      {(exercises.length > 10 || !!query) && <WorkoutSearch label={t('workout.find')} query={query} onChange={setQuery} />}
      <FlatList
        {...listProps}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            {targetSession?.guidance && <Text className="px-4 py-3 text-base text-content-primary">{targetSession.guidance}</Text>}
            {!!targetSession?.sequences?.length && (
              <View className="gap-2 px-4 my-2">
                {targetSession.sequences.map((seq) => {
                  const state = progress(targetSession, seq, settings)
                  return (
                    <View key={seq.id} className="gap-2">
                      {(isTemplate || state.next || state.pending.length > 0) && (
                        <ActionButton
                          rounded
                          key={seq.id}
                          tone="secondary"
                          icon={isTemplate ? 'edit' : 'play'}
                          title={seq.title + ' · ' + seq.order.length}
                          onPress={() =>
                            isTemplate
                              ? navigation.push('SequenceEditor', { sessionID, sequenceID: seq.id })
                              : sessionsNav.push('RunSequence', { sessionID, sequenceID: seq.id })
                          }
                        />
                      )}
                      {!isTemplate && seq.groups.map((group) => <GroupHistory key={group.id} workout={targetSession} seq={seq} group={group} />)}
                    </View>
                  )
                })}
              </View>
            )}
          </>
        }
        data={matching}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text className="p-6 text-center text-lg text-content-primary">{t(exercises.length ? 'workout.none' : 'list.exercise.empty.title')}</Text>
        }
        renderItem={(props: ListRenderItemInfo<IExerciseProps>) => (
          <ExerciseListItem sessionID={sessionID} isTemplate={isTemplate} selected={selectedID === props.item.id} inPane={!!selectedID} {...props} />
        )}
      />
      {!selectedID && <AddOptions expanded={panel === 'menu'} title={t('action.addExercise')} add={addExercise} options={() => setPanel('menu')} />}
      {panel === 'menu' && (
        <DetailsSheet title={t('plan.more')} close={close}>
          {isTemplate && (
            <ActionButton
              rounded
              icon="swap-horizontal-outline"
              title={t('superset.add')}
              onPress={() => {
                close()
                navigation.push('SupersetEditor', { sessionID })
              }}
            />
          )}
          {isTemplate && (
            <ActionButton
              rounded
              icon="list-outline"
              title={t('sequence.new')}
              onPress={() => {
                close()
                navigation.push('SequenceEditor', { sessionID })
              }}
            />
          )}
          <ActionButton rounded icon="duplicate-outline" title={t('plan.insert')} onPress={() => setPanel('insert')} />
        </DetailsSheet>
      )}
      {panel === 'insert' && targetSession && (
        <TemplatePicker
          close={close}
          exclude={isTemplate ? sessionID : undefined}
          select={(template) => {
            if (store.editSession(sessionID, appendTemplate(targetSession, template, uuid.v4, !isTemplate)) === 'success') {
              setQuery('')
              close()
            }
          }}
        />
      )}
    </>
  )
  if (selectedID) return content
  return (
    <>
      <WorkoutPanes parent={!isTemplate && <SessionList selectedID={sessionID} />}>{content}</WorkoutPanes>
    </>
  )
}
