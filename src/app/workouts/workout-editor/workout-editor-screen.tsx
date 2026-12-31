import type { StaticScreenProps } from '@react-navigation/native'
import { TabActions } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { View, ScrollView } from 'react-native'

import { copyNavigation } from '../copy-navigation'
import { copyToTemplate } from '../copy-to-template'
import { useWorkoutNavigation } from '../use-workout-navigation'
import { useIsTemplate } from '../workout-browse-provider'

import { useScreenTitle } from '@/app/use-screen-title'
import { useTrainingTabs } from '@/app/use-training-tabs'
import { ActionButton } from '@/shared/components/action-button'
import { DeleteButton } from '@/shared/components/delete-button'
import { Input } from '@/shared/components/forms/input'
import { getSessionTitle } from '@/shared/helpers'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { sessionFormSchema } from '@/shared/schemas'
import type { ISessionProps } from '@/shared/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

type TEditWorkoutParams = { sessionID?: string }
export const WorkoutEditorScreen = ({ route }: StaticScreenProps<TEditWorkoutParams>) => {
  const { sessionID } = route.params
  const isTemplate = useIsTemplate()
  const navigation = useWorkoutNavigation()
  const { t } = useTranslation()
  const tabs = useTrainingTabs()

  const { addSession: addTemplateSession } = useTemplatesStore()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSession, editSession, deleteSession } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const title = getSessionTitle(targetSession, isTemplate)

  const { form, closeAfterWrite } = useEditorDraft(
    {
      title: targetSession?.title ?? '',
      comment: targetSession?.comment ?? '',
    },
    () => targetSession?.exercises?.map((e) => e.title) ?? [],
  )

  const closeToList = navigation.goBack
  const saveSession = useCallback(() => {
    const result = sessionFormSchema.safeParse(form.state.values)
    if (!result.success) {
      alert(t('alert.fillRequired'))
      return
    }

    const { comment, title } = result.data

    if (sessionID) {
      const changes = {
        ...(comment !== (targetSession?.comment ?? '') && { comment: comment.trim() }),
        ...(title !== (targetSession?.title ?? '') && { title: title.trim() }),
      }
      if (editSession(sessionID, changes) !== 'success') return
      closeAfterWrite(closeToList)
      return
    }

    const id = uuid.v4()
    if (addSession({ id, comment: comment.trim(), title: title.trim() }) !== 'success') return
    closeAfterWrite(() => {
      navigation.replace('Workout', { sessionID: id })
    })
  }, [navigation, addSession, closeAfterWrite, closeToList, editSession, form, sessionID, t, targetSession])

  const remove = () => {
    if (!sessionID) return
    if (deleteSession(sessionID) === 'success') closeAfterWrite(closeToList)
  }

  const copySession = useCallback(() => {
    if (!targetSession) return

    const result = addTemplateSession(copyToTemplate(targetSession, uuid.v4, t('copy')))
    if (isTemplate) {
      if (result === 'success') closeToList()
      return
    }

    const libraryKey = tabs.getState()?.routes.find((route) => route.name === 'Library')?.state?.key
    copyNavigation(result, 'template', libraryKey).forEach(({ name, target }) => tabs.dispatch({ ...TabActions.jumpTo(name), target }))
  }, [addTemplateSession, closeToList, isTemplate, tabs, targetSession, t])

  useScreenTitle(title)
  return (
    <>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-4">
        <Input form={form} name="title" className="mt-5" label={t('label.title')} />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} />

        <View className="gap-3 mt-6">
          <ActionButton
            rounded
            title={
              targetSession
                ? t(isTemplate ? 'action.updateTemplate' : 'action.updateSession')
                : t(isTemplate ? 'action.addTemplate' : 'action.addSession')
            }
            icon={targetSession ? 'checkmark' : 'add'}
            onPress={saveSession}
          />
          <ActionButton
            rounded
            title={t(isTemplate ? 'action.duplicateTemplate' : 'action.toTemplates')}
            tone="secondary"
            disabled={!targetSession}
            onPress={copySession}
          />
          {sessionID && <DeleteButton rounded title={t(isTemplate ? 'action.deleteTemplate' : 'action.deleteSession')} onConfirm={remove} />}
        </View>
      </ScrollView>
    </>
  )
}
