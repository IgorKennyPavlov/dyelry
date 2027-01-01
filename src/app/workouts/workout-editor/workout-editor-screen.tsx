import type { StaticScreenProps } from '@react-navigation/native'
import { TabActions } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import { useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { View, ScrollView } from 'react-native'

import { copyTemplateToSession } from '../copy-template-to-session'
import { SelectCopy } from './select-copy'
import { copyNavigation } from '../copy-navigation'
import type { ICopyOptions } from '../copy-to-template'
import { copyToTemplate } from '../copy-to-template'
import { TemplatePicker } from '../template-picker'
import { useWorkoutNavigation } from '../use-workout-navigation'
import { useIsTemplate } from '../workout-browse-provider'

import { useRootNavigation } from '@/app/use-root-navigation'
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
  const root = useRootNavigation()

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
      comment: (isTemplate ? targetSession?.guidance : undefined) ?? targetSession?.comment ?? '',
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
        ...(comment !== ((isTemplate ? targetSession?.guidance : undefined) ?? targetSession?.comment ?? '') &&
          (isTemplate ? { guidance: comment.trim(), comment: undefined } : { comment: comment.trim() })),
        ...(title !== (targetSession?.title ?? '') && { title: title.trim() }),
      }
      if (editSession(sessionID, changes) !== 'success') return
      closeAfterWrite(closeToList)
      return
    }

    const id = uuid.v4()
    if (addSession({ id, [isTemplate ? 'guidance' : 'comment']: comment.trim(), title: title.trim() }) !== 'success') return
    closeAfterWrite(() => {
      navigation.replace('Workout', { sessionID: id })
    })
  }, [isTemplate, navigation, addSession, closeAfterWrite, closeToList, editSession, form, sessionID, t, targetSession])

  const remove = () => {
    if (!sessionID) return
    if (deleteSession(sessionID) === 'success') closeAfterWrite(closeToList)
  }

  const [picker, pick] = useState(false)
  const [selecting, select] = useState(false)
  const copySession = useCallback(
    (options: ICopyOptions) => {
      if (!targetSession) return

      const result = addTemplateSession(copyToTemplate(targetSession, uuid.v4, t('copy'), options))
      if (result === 'success') select(false)
      if (isTemplate) {
        if (result === 'success') closeToList()
        return
      }

      const libraryKey = tabs.getState()?.routes.find((route) => route.name === 'Library')?.state?.key
      copyNavigation(result, 'template', libraryKey).forEach(({ name, target }) => tabs.dispatch({ ...TabActions.jumpTo(name), target }))
    },
    [addTemplateSession, closeToList, isTemplate, tabs, targetSession, t],
  )

  useScreenTitle(title)
  return (
    <>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-4">
        {!sessionID && !isTemplate && (
          <View className="mt-4 gap-2">
            <ActionButton rounded tone="secondary" icon="copy-outline" title={t('plan.template')} onPress={() => pick(true)} />
            <ActionButton rounded tone="secondary" icon="albums-outline" title={t('program.from')} onPress={() => root.navigate('ProgramPicker')} />
            {picker && (
              <TemplatePicker
                close={() => pick(false)}
                select={(item) => {
                  const copy = copyTemplateToSession(item, uuid.v4)
                  if (addSession(copy) === 'success') {
                    pick(false)
                    closeAfterWrite(() => navigation.replace('Workout', { sessionID: copy.id }))
                  }
                }}
              />
            )}
          </View>
        )}
        {selecting && targetSession && <SelectCopy source={targetSession} close={() => select(false)} save={copySession} />}
        <Input form={form} name="title" className="mt-5" label={t('label.title')} />
        <Input form={form} name="comment" className="mt-5" label={t(isTemplate ? 'plan.instruction' : 'label.comment')} />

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
            icon="copy-outline"
            title={t(isTemplate ? 'action.duplicateTemplate' : 'action.toTemplates')}
            tone="secondary"
            disabled={!targetSession}
            onPress={() => (isTemplate ? copySession({ mode: 'original', template: true }) : select(true))}
          />
          {sessionID && <DeleteButton rounded title={t(isTemplate ? 'action.deleteTemplate' : 'action.deleteSession')} onConfirm={remove} />}
        </View>
      </ScrollView>
    </>
  )
}
