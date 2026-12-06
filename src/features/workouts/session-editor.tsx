import { useForm } from '@tanstack/react-form'
import { uuid } from 'expo-modules-core'
import { Tabs, useFocusEffect, useLocalSearchParams, router } from 'expo-router'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, View, Alert } from 'react-native'

import { Input } from '@/components/forms/input'
import { getSessionTitle } from '@/global/helpers'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { sessionFormSchema } from '@/global/schemas'
import type { ISessionProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ISessionEditorProps {
  isTemplate?: boolean
}

const REPLACER = ['id', 'title', 'exercises', 'sets', 'weight', 'reps', 'side']

export const SessionEditor = ({ isTemplate }: ISessionEditorProps) => {
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()

  const { sessionID } = useLocalSearchParams<{
    sessionID?: string
  }>()

  const { addSession: addTemplateSession } = useTemplatesStore()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSession, editSession, deleteSession } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const title = useMemo(() => getSessionTitle(targetSession, isTemplate), [targetSession, isTemplate])

  const form = useForm({
    defaultValues: {
      title: '',
      comment: '',
    },
  })

  useFocusEffect(
    useCallback(() => {
      form.setFieldValue('title', targetSession?.title || '')
      form.setFieldValue('comment', targetSession?.comment || '')
    }, [form, targetSession]),
  )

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
      router.dismissTo(`/${isTemplate ? 'template' : 'session'}`)
      return
    }

    const id = uuid.v4()
    if (addSession({ id, comment: comment.trim(), title: title.trim() }) !== 'success') return
    router.replace({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]`,
      params: { sessionID: id },
    })
  }, [addSession, editSession, form, sessionID, isTemplate, t, targetSession])

  const confirmDelete = useCallback(() => {
    if (!sessionID) return

    Alert.alert(
      t('alert.deleteSession.title'),
      t('areYouSure'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (deleteSession(sessionID) !== 'success') return
            router.dismissTo(`/${isTemplate ? 'template' : 'session'}`)
          },
        },
      ],
      { cancelable: true },
    )
  }, [deleteSession, sessionID, isTemplate, t])

  const copySession = useCallback(() => {
    if (!targetSession) return

    const tplString = JSON.stringify(targetSession, REPLACER)
    const sessionCopy: ISessionProps = JSON.parse(tplString, (key: string, value: unknown) => (key === 'id' ? uuid.v4() : value))

    const result = addTemplateSession({
      ...sessionCopy,
      title: sessionCopy.title + `(${t('copy')})`,
    })
    if (result === 'success') router.replace('/template')
  }, [addTemplateSession, targetSession, t])

  return (
    <>
      <Tabs.Screen options={{ title }} />

      <View className="flex-1">
        <Input form={form} name="title" className="mt-5" label={t('label.title')} />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} />
      </View>

      {!isKeyboardVisible && (
        <View>
          {sessionID && <Button title={t('action.deleteSession')} color="red" onPress={confirmDelete} />}

          <View className="flex-row">
            <View className="flex-1">
              <Button title={targetSession ? t('action.updateSession') : t('action.addSession')} onPress={saveSession} />
            </View>
            <View className="flex-1">
              <Button title={t('action.toTemplates')} color="orange" disabled={!targetSession} onPress={copySession} />
            </View>
          </View>
        </View>
      )}
    </>
  )
}
