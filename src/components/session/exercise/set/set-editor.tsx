import { useForm } from '@tanstack/react-form'
import { Stack, useFocusEffect, useLocalSearchParams, router } from 'expo-router'
import { useCallback, useState, useRef, type RefObject, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, Button, View, ScrollView, Alert } from 'react-native'

import { Feels, FeelsReadable, FeelsColors, SidesReadable } from '../../../../global/constants'
import { getIntervalSeconds } from '../../../../global/helpers'
import { useKeyboard } from '../../../../global/hooks/use-keyboard'
import { setFormSchema } from '../../../../global/schemas'
import type { ISessionProps, IExerciseProps } from '../../../../global/types'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '../../../../store/keys'
import { useExerciseDataStore } from '../../../../store/persistent-store/exercise-data-store'
import { useSessionsStore } from '../../../../store/persistent-store/sessions-store'
import { useTemplatesStore } from '../../../../store/persistent-store/templates-store'
import { Input } from '../../../forms/input'
import { Select } from '../../../forms/select'

interface ISetEditorProps {
  isTemplate?: boolean
}

export const SetEditor = ({ isTemplate }: ISetEditorProps) => {
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()

  const { [EXERCISE_DATA]: exerciseData } = useExerciseDataStore()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore
  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { addSet, editSet, deleteSet } = store

  const params = useLocalSearchParams<{
    sessionID: string
    exerciseID: string
    setID: string
  }>()
  const { sessionID, exerciseID, setID } = params

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const targetSet = useMemo(() => targetExercise?.sets?.find((s) => s.id === setID), [targetExercise, setID])

  const [timer, setTimer] = useState(0)
  const intervalId: RefObject<number | null> = useRef(null)

  const isEditing = targetSet?.weight !== undefined && targetSet.reps !== undefined

  const form = useForm({
    defaultValues: {
      weight: String(targetSet?.weight ?? ''),
      reps: String(targetSet?.reps ?? ''),
      feels: isEditing ? targetSet.feels : (targetSet?.feels ?? Feels.Ok),
      comment: String(targetSet?.comment || ''),
      side: targetSet?.side,
    },
  })

  useFocusEffect(
    useCallback(() => {
      if (isEditing || !targetSet?.end) return

      intervalId.current = window.setInterval(() => {
        setTimer(getIntervalSeconds(new Date(), targetSet.end as Date))
      }, 1000)

      return () => clearInterval(intervalId.current as number)
    }, [isEditing, targetSet?.end]),
  )

  const isUnilateral = useMemo(
    () => (targetExercise?.title ? exerciseData[targetExercise.title]?.unilateral : undefined),
    [exerciseData, targetExercise],
  )

  const editSetParams = useCallback(() => {
    if (!sessionID || !exerciseID || !setID) return

    const formValues = form.state.values
    const { weight, reps } = formValues
    const result = setFormSchema.safeParse({
      ...formValues,
      weight: targetSet?.weight === null && !weight.trim() ? null : weight,
      reps: targetSet?.reps === null && !reps.trim() ? null : reps,
    })

    if (!result.success) {
      alert(t('alert.fillRequired'))
      return
    }

    if (isUnilateral && result.data.side === undefined) {
      alert(t('alert.selectSideForUnilateral'))
      return
    }

    // Include absent picker values so clearing a selection removes the stored value.
    const { weight: savedWeight, reps: savedReps, feels, side, comment } = result.data
    const updatedSet = { weight: savedWeight, reps: savedReps, feels, side, comment: comment.trim() }

    if (targetSet) {
      editSet(sessionID, exerciseID, setID, updatedSet)
    } else {
      addSet(sessionID, exerciseID, { id: setID, ...updatedSet })
    }

    router.dismissTo({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
      params: { sessionID, exerciseID },
    })
  }, [t, form, editSet, sessionID, exerciseID, setID, targetSet, addSet, isTemplate, isUnilateral])

  const confirmDelete = useCallback(() => {
    if (!sessionID || !exerciseID || !setID) return

    Alert.alert(
      t('alert.deleteSet.title'),
      t('areYouSure'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            deleteSet(sessionID, exerciseID, setID)
            router.dismissTo({
              pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
              params: { sessionID, exerciseID },
            })
          },
        },
      ],
      { cancelable: true },
    )
  }, [t, deleteSet, exerciseID, sessionID, setID, isTemplate])

  const title = useMemo(() => {
    let res = isEditing ? t('header.editSet') : t('header.inputSetParams')

    if (targetExercise?.title) {
      res += ` (${targetExercise.title})`
    }

    return res
  }, [t, isEditing, targetExercise?.title])

  const feelingOptions = useMemo(
    () =>
      Array.from(FeelsReadable.entries()).map(([value, translationKey]) => {
        return {
          label: t(translationKey),
          value,
          style: { color: FeelsColors.get(value) },
        }
      }),
    [t],
  )

  const sideOptions = useMemo(
    () =>
      Array.from(SidesReadable.entries()).map(([value, translationKey]) => {
        return { label: t(translationKey), value }
      }),
    [t],
  )

  return (
    <>
      <Stack.Screen options={{ title }} />

      <ScrollView className="flex-1">
        {isUnilateral && (
          <Select
            form={form}
            name="side"
            className="mt-5"
            label={t('label.side')}
            options={[{ label: t('label.selectSide'), value: undefined }, ...sideOptions]}
            required
          />
        )}

        <Input form={form} name="weight" className="mt-5" label={t('label.weight')} inputMode="numeric" required={targetSet?.weight !== null} />
        <Input form={form} name="reps" className="mt-5" label={t('label.reps')} inputMode="numeric" required={targetSet?.reps !== null} />
        <Select form={form} name="feels" className="mt-5" label={t('label.feels')} options={[{ label: t('label.noFeel') }, ...feelingOptions]} />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} multiline />

        {!isEditing && (
          <View className="mt-5">
            <Text>{t('label.restTimer').toUpperCase()}:</Text>
            <Text className="text-[44px] text-green-600">{String(timer)}</Text>
          </View>
        )}
      </ScrollView>

      {!isKeyboardVisible && (
        <View>
          <Button title={t('action.deleteSet')} color="red" onPress={confirmDelete} />
          <Button title={t('action.saveSet')} onPress={editSetParams} />
        </View>
      )}
    </>
  )
}
