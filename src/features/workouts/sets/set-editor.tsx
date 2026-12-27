import { Stack, useFocusEffect, router } from 'expo-router'
import { useCallback, useState, useRef, type RefObject, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, ScrollView, Alert } from 'react-native'

import { EXERCISE_DETAIL_ROUTE } from '../workout-routes'

import { ActionButton } from '@/components/action-button'
import { Input } from '@/components/forms/input'
import { Select } from '@/components/forms/select'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { Feels, FeelsReadable, FeelColorRoles, SidesReadable, TrackingModes } from '@/global/constants'
import { getCompletedSetSeconds, getIntervalSeconds } from '@/global/helpers'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { setFormSchema, timedSetFormSchema } from '@/global/schemas'
import type { ISessionProps, IExerciseProps } from '@/global/types'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ISetEditorProps {
  isTemplate?: boolean
  sessionID: string
  exerciseID: string
  setID: string
}

export const SetEditor = ({ sessionID, exerciseID, setID, isTemplate }: ISetEditorProps) => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()

  const { [EXERCISE_DATA]: exerciseData } = useExerciseDataStore()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore
  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]
  const { editSet, deleteSet } = store

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const targetSet = useMemo(() => targetExercise?.sets?.find((s) => s.id === setID), [targetExercise, setID])

  const [timer, setTimer] = useState(0)
  const intervalId: RefObject<number | null> = useRef(null)

  const exerciseSettings = targetExercise && Object.hasOwn(exerciseData, targetExercise.title) ? exerciseData[targetExercise.title] : undefined
  const trackingMode = exerciseSettings?.trackingMode ?? TrackingModes.Reps
  const isTimed = trackingMode === TrackingModes.Time
  const isEditing = targetSet?.weight !== undefined && (isTimed || targetSet.reps !== undefined)
  const duration = !isTemplate && isTimed && targetSet ? getCompletedSetSeconds(targetSet) : undefined

  const { form, closeAfterWrite } = useEditorDraft({
    weight: String(targetSet?.weight ?? ''),
    reps: String(targetSet?.reps ?? ''),
    feels: isEditing ? targetSet.feels : (targetSet?.feels ?? Feels.Ok),
    comment: targetSet?.comment ?? '',
    side: targetSet?.side,
  })

  const closeToExercise = useCallback(
    () =>
      router.dismissTo({
        pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
        params: { sessionID, exerciseID },
      }),
    [sessionID, exerciseID, isTemplate],
  )
  const headerLeft = useOwnerBack(closeToExercise, { name: EXERCISE_DETAIL_ROUTE, params: { sessionID, exerciseID } })

  useFocusEffect(
    useCallback(() => {
      if (isEditing || !targetSet?.end) return

      intervalId.current = window.setInterval(() => {
        setTimer(getIntervalSeconds(new Date(), targetSet.end as Date))
      }, 1000)

      return () => clearInterval(intervalId.current as number)
    }, [isEditing, targetSet?.end]),
  )

  const isUnilateral = exerciseSettings?.unilateral

  const editSetParams = useCallback(() => {
    if (!sessionID || !exerciseID || !setID) return

    const { weight, reps, ...formValues } = form.state.values
    const setSchema = isTimed ? timedSetFormSchema : setFormSchema
    const result = setSchema.safeParse({
      ...formValues,
      weight: targetSet?.weight === null && !weight.trim() ? null : weight,
      ...(!isTimed && { reps: targetSet?.reps === null && !reps.trim() ? null : reps }),
    })

    if (!result.success) {
      alert(t('alert.fillRequired'))
      return
    }

    if (isUnilateral && result.data.side === undefined) {
      alert(t('alert.selectSideForUnilateral'))
      return
    }

    const { weight: savedWeight, reps: savedReps, feels, side, comment } = result.data
    const updatedSet = {
      weight: savedWeight,
      ...(savedReps !== undefined && { reps: savedReps }),
      ...(feels !== targetSet?.feels && { feels }),
      ...(side !== targetSet?.side && { side }),
      ...(comment !== (targetSet?.comment ?? '') && { comment: comment.trim() }),
    }

    if (editSet(sessionID, exerciseID, setID, updatedSet) !== 'success') return

    closeAfterWrite(closeToExercise)
  }, [t, form, closeAfterWrite, closeToExercise, editSet, sessionID, exerciseID, setID, targetSet, isUnilateral, isTimed])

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
            if (deleteSet(sessionID, exerciseID, setID) !== 'success') return
            closeAfterWrite(closeToExercise)
          },
        },
      ],
      { cancelable: true },
    )
  }, [t, closeAfterWrite, closeToExercise, deleteSet, exerciseID, sessionID, setID])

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
          color: colors.effort[FeelColorRoles[value]],
        }
      }),
    [colors.effort, t],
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
      <Stack.Screen options={{ title, headerLeft }} />

      <ScrollView className="flex-1" contentContainerClassName="px-4 pb-4">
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
        {isTimed ? (
          !isTemplate && (
            <View className="mt-5">
              <Text className="text-content-primary">{t('label.duration')}</Text>
              <Text className="text-xl text-content-primary">
                {duration === undefined ? '--' : t('units.seconds', { value: Math.round(duration) })}
              </Text>
            </View>
          )
        ) : (
          <Input form={form} name="reps" className="mt-5" label={t('label.reps')} inputMode="numeric" required={targetSet?.reps !== null} />
        )}
        <Select form={form} name="feels" className="mt-5" label={t('label.feels')} options={[{ label: t('label.noFeel') }, ...feelingOptions]} />
        <Input form={form} name="comment" className="mt-5" label={t('label.comment')} multiline />

        {!isEditing && (!isTemplate || !isTimed) && (
          <View className="mt-5">
            <Text className="text-content-primary">{t('label.restTimer').toUpperCase()}:</Text>
            <Text className="tabular-nums text-[44px] text-timer-rest">{String(timer)}</Text>
          </View>
        )}
      </ScrollView>

      {!isKeyboardVisible && (
        <View>
          <ActionButton title={t('action.deleteSet')} tone="destructive" onPress={confirmDelete} />
          <ActionButton title={t('action.saveSet')} onPress={editSetParams} />
        </View>
      )}
    </>
  )
}
