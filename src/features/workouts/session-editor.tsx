import { uuid } from 'expo-modules-core'
import { Stack, useNavigation, router } from 'expo-router'
import { TabActions } from 'expo-router/react-navigation'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Alert, ScrollView } from 'react-native'

import { ActionButton } from '@/components/action-button'
import { Input } from '@/components/forms/input'
import { getSessionTitle } from '@/global/helpers'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { sessionFormSchema } from '@/global/schemas'
import type { ISessionProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ISessionEditorProps {
  isTemplate?: boolean
  sessionID?: string
}

const REPLACER = ['id', 'title', 'exercises', 'sets', 'weight', 'reps', 'side']

export const SessionEditor = ({ sessionID, isTemplate }: ISessionEditorProps) => {
  const { t } = useTranslation()
  const tabs = useNavigation('/(tabs)')

  const { addSession: addTemplateSession } = useTemplatesStore()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSession, editSession, deleteSession } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const title = getSessionTitle(targetSession, isTemplate)

  const { form, closeAfterWrite } = useEditorDraft({
    title: targetSession?.title ?? '',
    comment: targetSession?.comment ?? '',
  })

  const listPath = isTemplate ? '/template' : '/session'
  const closeToList = useCallback(() => router.dismissTo(listPath), [listPath])
  const headerLeft = useOwnerBack(closeToList, { name: 'index' })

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
      router.replace({
        pathname: `${listPath}/[sessionID]`,
        params: { sessionID: id },
      })
    })
  }, [addSession, closeAfterWrite, closeToList, editSession, form, sessionID, listPath, t, targetSession])

  const confirmDelete = useCallback(() => {
    if (!sessionID) return

    Alert.alert(
      t(isTemplate ? 'alert.deleteTemplate.title' : 'alert.deleteSession.title'),
      t('areYouSure'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (deleteSession(sessionID) !== 'success') return
            closeAfterWrite(closeToList)
          },
        },
      ],
      { cancelable: true },
    )
  }, [closeAfterWrite, closeToList, deleteSession, isTemplate, sessionID, t])

  const copySession = useCallback(() => {
    if (!targetSession) return

    const tplString = JSON.stringify(targetSession, REPLACER)
    const sessionCopy: ISessionProps = JSON.parse(tplString, (key: string, value: unknown) => (key === 'id' ? uuid.v4() : value))

    const result = addTemplateSession({
      ...sessionCopy,
      title: (sessionCopy.title || '') + `(${t('copy')})`,
    })
    if (result !== 'success') return

    if (isTemplate) closeToList()
    else {
      // First entry defaults to Templates. A mounted Library has its own tab state.
      const libraryKey = tabs.getState()?.routes.find((route) => route.name === '(library)')?.state?.key
      tabs.dispatch(TabActions.jumpTo('(library)'))
      if (libraryKey) tabs.dispatch({ ...TabActions.jumpTo('template'), target: libraryKey })
    }
  }, [addTemplateSession, closeToList, isTemplate, tabs, targetSession, t])

  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />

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
            onPress={saveSession}
          />
          <ActionButton
            rounded
            title={t(isTemplate ? 'action.duplicateTemplate' : 'action.toTemplates')}
            tone="secondary"
            disabled={!targetSession}
            onPress={copySession}
          />
          {sessionID && (
            <ActionButton
              rounded
              title={t(isTemplate ? 'action.deleteTemplate' : 'action.deleteSession')}
              tone="destructive"
              onPress={confirmDelete}
            />
          )}
        </View>
      </ScrollView>
    </>
  )
}
