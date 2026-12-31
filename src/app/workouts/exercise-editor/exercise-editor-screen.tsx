import type { StaticScreenProps } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, ScrollView } from 'react-native'

import { ChangeButton } from '../sequences/change-button'
import { useWorkoutNavigation } from '../use-workout-navigation'
import { useIsTemplate } from '../workout-browse-provider'

import { useMovementNames } from '@/app/use-movement-names'
import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { useKeyboard } from '@/shared/hooks/use-keyboard'
import { exerciseFormSchema } from '@/shared/schemas'
import type { IExerciseProps, ISessionProps } from '@/shared/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

type TEditExerciseParams = { sessionID: string; exerciseID?: string }
export const ExerciseEditorScreen = ({ route }: StaticScreenProps<TEditExerciseParams>) => {
  const { sessionID, exerciseID } = route.params
  const isTemplate = useIsTemplate()
  const navigation = useWorkoutNavigation()
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()
  const uniqueExerciseTitles = useMovementNames()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addExercise, editExercise, deleteExercise } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const { form, closeAfterWrite } = useEditorDraft(
    {
      title: targetExercise?.title ?? '',
      comment: (isTemplate ? targetExercise?.guidance : undefined) ?? targetExercise?.comment ?? '',
    },
    (v) => [targetExercise?.title ?? '', v.title.trim()],
  )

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
        ...(comment !== ((isTemplate ? targetExercise?.guidance : undefined) ?? targetExercise?.comment ?? '') &&
          (isTemplate ? { guidance: comment.trim(), comment: undefined } : { comment: comment.trim() })),
      }
      if (editExercise(sessionID, exerciseID, changes) !== 'success') return
      closeAfterWrite(closeToSession)
      return
    }

    const id = uuid.v4()
    if (addExercise(sessionID, { id, title: title.trim(), [isTemplate ? 'guidance' : 'comment']: comment.trim() }) !== 'success') return
    closeAfterWrite(() => {
      navigation.replace('Exercise', { sessionID, exerciseID: id })
    })
  }, [isTemplate, navigation, addExercise, closeAfterWrite, closeToSession, editExercise, form, exerciseID, sessionID, t, targetExercise])

  const remove = (dissolve: string[]) => {
    if (!sessionID || !exerciseID) return
    if (deleteExercise(sessionID, exerciseID, dissolve) === 'success') closeAfterWrite(closeToSession)
  }

  const title = useMemo(() => {
    let res = exerciseID ? t('header.editExercise') : t('header.createExercise')

    if (targetExercise?.title) {
      res += ` (${targetExercise.title})`
    }

    return (isTemplate ? '*' : '') + res
  }, [t, exerciseID, targetExercise?.title, isTemplate])

  useScreenTitle(title)
  return (
    <>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-4">
        <Input form={form} name="title" className="mt-5" label={t('label.title')} autocomplete={uniqueExerciseTitles} required />
        <Input form={form} name="comment" className="mt-5" label={t(isTemplate ? 'plan.instruction' : 'label.comment')} />
      </ScrollView>

      {!isKeyboardVisible && (
        <View className="flex-row">
          <ActionButton
            fillRow
            icon={targetExercise ? 'checkmark' : 'add'}
            title={targetExercise ? t('action.updateExercise') : t('action.addExercise')}
            onPress={saveExercise}
          />
          {targetExercise && (
            <ChangeButton workout={targetSession} remove={{ exerciseID }} fillRow title={t('action.deleteExercise')} onConfirm={remove} />
          )}
        </View>
      )}
    </>
  )
}
