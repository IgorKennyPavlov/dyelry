import { useForm } from '@tanstack/react-form'
import { uuid } from 'expo-modules-core'
import { Stack, useLocalSearchParams, router } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, View, Button } from 'react-native'

import { Input } from '@/components/forms/input'
import { getUniqueExerciseTitles } from '@/global/helpers'
import { useAllSessionData } from '@/global/hooks/use-all-session-data'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { exerciseFormSchema } from '@/global/schemas'
import type { IExerciseProps, ISessionProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface IExerciseEditorProps {
  isTemplate?: boolean
}

export const ExerciseEditor = ({ isTemplate }: IExerciseEditorProps) => {
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()

  const params = useLocalSearchParams<{
    sessionID: string
    exerciseID?: string
  }>()
  const { sessionID, exerciseID } = params

  const allSessions = useAllSessionData()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addExercise, editExercise, deleteExercise } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const form = useForm({
    defaultValues: {
      title: targetExercise?.title || '',
      comment: targetExercise?.comment || '',
    },
  })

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
      router.dismissTo({
        pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]`,
        params: { sessionID },
      })
      return
    }

    const id = uuid.v4()
    if (addExercise(sessionID, { id, title: title.trim(), comment: comment.trim() }) !== 'success') return
    router.replace({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
      params: { sessionID, exerciseID: id },
    })
  }, [addExercise, editExercise, form, exerciseID, sessionID, isTemplate, t, targetExercise])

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
            router.dismissTo({
              pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]`,
              params: { sessionID },
            })
          },
        },
      ],
      { cancelable: true },
    )
  }, [t, deleteExercise, exerciseID, sessionID, isTemplate])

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
      <Stack.Screen options={{ title, headerBackVisible: false }} />

      <View className="flex-1">
        <Input form={form} name="title" className="mt-5" label={t('label.title')} autocomplete={uniqueExerciseTitles} required />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} />
      </View>

      {!isKeyboardVisible && (
        <View>
          {targetExercise && <Button title={t('action.deleteExercise')} color="red" onPress={confirmDelete} />}

          <Button title={targetExercise ? t('action.updateExercise') : t('action.addExercise')} onPress={saveExercise} />
        </View>
      )}
    </>
  )
}
