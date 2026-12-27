import { uuid } from 'expo-modules-core'
import { Stack, useRouter } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, View, ScrollView } from 'react-native'

import { WORKOUT_DETAIL_ROUTE } from '../workout-routes'

import { ActionButton } from '@/components/action-button'
import { Input } from '@/components/forms/input'
import { getUniqueExerciseTitles } from '@/global/helpers'
import { useAllSessionData } from '@/global/hooks/use-all-session-data'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { exerciseFormSchema } from '@/global/schemas'
import type { IExerciseProps, ISessionProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface IExerciseEditorProps {
  isTemplate?: boolean
  sessionID: string
  exerciseID?: string
}

export const ExerciseEditor = ({ sessionID, exerciseID, isTemplate }: IExerciseEditorProps) => {
  const router = useRouter()
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()
  const allSessions = useAllSessionData()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addExercise, editExercise, deleteExercise } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const { form, closeAfterWrite } = useEditorDraft({
    title: targetExercise?.title ?? '',
    comment: targetExercise?.comment ?? '',
  })

  const sessionPath = isTemplate ? '/template' : '/session'
  const closeToSession = useCallback(
    () => router.dismissTo({ pathname: `${sessionPath}/[sessionID]`, params: { sessionID } }),
    [router, sessionID, sessionPath],
  )
  const headerLeft = useOwnerBack(closeToSession, { name: WORKOUT_DETAIL_ROUTE, params: { sessionID } })

  const saveExercise = useCallback(() => {
    if (!sessionID) return

    const formValues = form.state.values
    const result = exerciseFormSchema.safeParse(formValues)

    if (!result.success) {
      alert(t('alert.fillRequired'))
      return
    }

    const { title, comment } = result.data

    if (exerciseID) {
      const changes = {
        ...(title !== targetExercise?.title && { title: title.trim() }),
        ...(comment !== (targetExercise?.comment ?? '') && { comment: comment.trim() }),
      }
      if (editExercise(sessionID, exerciseID, changes) !== 'success') return
      closeAfterWrite(closeToSession)
      return
    }

    const id = uuid.v4()
    if (addExercise(sessionID, { id, title: title.trim(), comment: comment.trim() }) !== 'success') return
    closeAfterWrite(() => {
      router.replace({
        pathname: `${sessionPath}/[sessionID]/exercise/[exerciseID]`,
        params: { sessionID, exerciseID: id },
      })
    })
  }, [router, addExercise, closeAfterWrite, closeToSession, editExercise, form, exerciseID, sessionID, sessionPath, t, targetExercise])

  const confirmDelete = useCallback(() => {
    if (!sessionID || !exerciseID) return

    Alert.alert(
      t('alert.deleteExercise.title'),
      t('areYouSure'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (deleteExercise(sessionID, exerciseID) !== 'success') return
            closeAfterWrite(closeToSession)
          },
        },
      ],
      { cancelable: true },
    )
  }, [t, closeAfterWrite, closeToSession, deleteExercise, exerciseID, sessionID])

  const title = useMemo(() => {
    let res = exerciseID ? t('header.editExercise') : t('header.createExercise')

    if (targetExercise?.title) {
      res += ` (${targetExercise.title})`
    }

    return (isTemplate ? '*' : '') + res
  }, [t, exerciseID, targetExercise?.title, isTemplate])

  const uniqueExerciseTitles = useMemo(() => getUniqueExerciseTitles(allSessions), [allSessions])

  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />

      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-4">
        <Input form={form} name="title" className="mt-5" label={t('label.title')} autocomplete={uniqueExerciseTitles} required />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} />
      </ScrollView>

      {!isKeyboardVisible && (
        <View>
          {targetExercise && <ActionButton title={t('action.deleteExercise')} tone="destructive" onPress={confirmDelete} />}

          <ActionButton title={targetExercise ? t('action.updateExercise') : t('action.addExercise')} onPress={saveExercise} />
        </View>
      )}
    </>
  )
}
