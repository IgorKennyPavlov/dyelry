import type { StaticScreenProps } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, ScrollView } from 'react-native'

import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/components/action-button'
import { DeleteButton } from '@/components/delete-button'
import { Input } from '@/components/forms/input'
import { useWorkoutNavigation } from '@/features/workouts/use-workout-navigation'
import { useIsTemplate } from '@/features/workouts/workout-browse-provider'
import { getUniqueExerciseTitles } from '@/global/helpers'
import { useAllSessionData } from '@/global/hooks/use-all-session-data'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { exerciseFormSchema } from '@/global/schemas'
import type { IExerciseProps, ISessionProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

type TEditExerciseParams = { sessionID: string; exerciseID?: string }
export const ExerciseEditor = ({ route }: StaticScreenProps<TEditExerciseParams>) => {
  const { sessionID, exerciseID } = route.params
  const isTemplate = useIsTemplate()
  const navigation = useWorkoutNavigation()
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

  const closeToSession = navigation.goBack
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
      navigation.replace('Exercise', { sessionID, exerciseID: id })
    })
  }, [navigation, addExercise, closeAfterWrite, closeToSession, editExercise, form, exerciseID, sessionID, t, targetExercise])

  const remove = () => {
    if (!sessionID || !exerciseID) return
    if (deleteExercise(sessionID, exerciseID) === 'success') closeAfterWrite(closeToSession)
  }

  const title = useMemo(() => {
    let res = exerciseID ? t('header.editExercise') : t('header.createExercise')

    if (targetExercise?.title) {
      res += ` (${targetExercise.title})`
    }

    return (isTemplate ? '*' : '') + res
  }, [t, exerciseID, targetExercise?.title, isTemplate])

  const uniqueExerciseTitles = useMemo(() => getUniqueExerciseTitles(allSessions), [allSessions])

  useScreenTitle(title)
  return (
    <>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-4">
        <Input form={form} name="title" className="mt-5" label={t('label.title')} autocomplete={uniqueExerciseTitles} required />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} />
      </ScrollView>

      {!isKeyboardVisible && (
        <View className="flex-row">
          <ActionButton
            fillRow
            icon={targetExercise ? 'checkmark' : 'add'}
            title={targetExercise ? t('action.updateExercise') : t('action.addExercise')}
            onPress={saveExercise}
          />
          {targetExercise && <DeleteButton fillRow title={t('action.deleteExercise')} onConfirm={remove} />}
        </View>
      )}
    </>
  )
}
