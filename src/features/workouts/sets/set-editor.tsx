import { useStore as useFormState } from '@tanstack/react-form'
import { Stack, useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, Pressable, useWindowDimensions } from 'react-native'

import { MetricInput } from './metric-input'
import { suggestSet } from './set-prefill'
import { effortTextClasses } from '../effort-styles'
import { Exercise } from '../exercises/exercise'
import { setHistory } from '../exercises/set-history'
import { WorkoutPanes } from '../workout-panes'
import { EXERCISE_DETAIL_ROUTE } from '../workout-routes'

import { ActionButton } from '@/components/action-button'
import { DeleteButton } from '@/components/delete-button'
import { EditorScrollView } from '@/components/forms/editor-scroll-view'
import { Input } from '@/components/forms/input'
import { usePrefillPreference } from '@/features/settings/prefill-preference'
import { Feels, FeelsReadable, FeelColorRoles, SidesReadable, TrackingModes } from '@/global/constants'
import { getCompletedSetSeconds, getIntervalSeconds } from '@/global/helpers'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { templateSideSchema, setFormSchema, timedSetFormSchema } from '@/global/schemas'
import type { ISessionProps, IExerciseProps } from '@/global/types'
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

const effortBorderClasses = {
  nothing: 'border-effort-nothing',
  easy: 'border-effort-easy',
  ok: 'border-effort-ok',
  hard: 'border-effort-hard',
  failed: 'border-effort-failed',
}

interface ISetEditorProps {
  isTemplate?: boolean
  sessionID: string
  exerciseID: string
  setID: string
}

export const SetEditor = ({ sessionID, exerciseID, setID, isTemplate }: ISetEditorProps) => {
  const router = useRouter()
  const { fontScale } = useWindowDimensions()
  const checkWidth = 22 * fontScale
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

  const [timer, setTimer] = useState(0)

  const exerciseSettings = targetExercise && Object.hasOwn(exerciseData, targetExercise.title) ? exerciseData[targetExercise.title] : undefined
  const trackingMode = exerciseSettings?.trackingMode ?? TrackingModes.Reps
  const isTimed = trackingMode === TrackingModes.Time
  const row = useMemo(
    () => setHistory(targetSession, exerciseID, !!isTemplate, isTimed, sessions).find(({ set }) => set.id === setID),
    [targetSession, exerciseID, isTemplate, isTimed, sessions, setID],
  )
  const targetSet = row?.set
  const liveSince = row?.status === 'details' ? row.liveSince : undefined
  const duration = !isTemplate && targetSet ? getCompletedSetSeconds(targetSet) : undefined

  const [history] = useState(() =>
    !isTemplate && usePrefillPreference.getState().enabled && targetExercise && targetSet
      ? {
          sessions,
          sessionID,
          exerciseID,
          title: targetExercise.title,
          target: targetSet,
          timed: isTimed,
          unilateral: !!exerciseSettings?.unilateral,
        }
      : undefined,
  )
  const { form, closeAfterWrite } = useEditorDraft({
    weight: targetSet?.weight === undefined ? undefined : String(targetSet.weight ?? ''),
    reps: targetSet?.reps === undefined ? undefined : String(targetSet.reps ?? ''),
    feels: targetSet?.feels ?? Feels.Ok,
    comment: targetSet?.comment ?? '',
    side: targetSet?.side,
  })

  // Undefined means untouched. Even an empty string is a manual override.
  const { side: selectedSide, weight: enteredWeight, reps: enteredReps } = useFormState(form.store, (state) => state.values)
  const suggestion = useMemo(() => history && suggestSet({ ...history, side: selectedSide }), [history, selectedSide])
  const showHint = suggestion && (enteredWeight === undefined || (!isTimed && enteredReps === undefined))

  const closeToExercise = useCallback(
    () =>
      router.dismissTo({
        pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
        params: { sessionID, exerciseID },
      }),
    [router, sessionID, exerciseID, isTemplate],
  )
  const headerLeft = useOwnerBack(closeToExercise, { name: EXERCISE_DETAIL_ROUTE, params: { sessionID, exerciseID } })

  useFocusEffect(
    useCallback(() => {
      if (!liveSince) return
      const tick = () => setTimer(Math.max(0, getIntervalSeconds(new Date(), liveSince)))
      tick()
      const interval = setInterval(tick, 1000)
      return () => clearInterval(interval)
    }, [liveSince]),
  )

  const isUnilateral = exerciseSettings?.unilateral

  const editSetParams = useCallback(() => {
    if (!sessionID || !exerciseID || !setID) return

    if (isTemplate) {
      const parsed = templateSideSchema.safeParse(form.state.values.side)
      if (!parsed.success || (isUnilateral && !parsed.data)) return alert(t('alert.selectSideForUnilateral'))
      if (editSet(sessionID, exerciseID, setID, { side: parsed.data }) === 'success') closeAfterWrite(closeToExercise)
      return
    }
    const current = history && suggestSet({ ...history, side: form.state.values.side })
    const { weight = current?.weight ?? '', reps = current?.reps ?? '', ...formValues } = form.state.values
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
  }, [t, isTemplate, history, form, closeAfterWrite, closeToExercise, editSet, sessionID, exerciseID, setID, targetSet, isUnilateral, isTimed])

  const remove = () => {
    if (!sessionID || !exerciseID || !setID) return
    if (deleteSet(sessionID, exerciseID, setID) === 'success') closeAfterWrite(closeToExercise)
  }

  const number = (targetExercise?.sets?.findIndex((set) => set.id === setID) ?? -1) + 1
  const title = t('setEntry.title', { number })

  const feelingOptions = useMemo(
    () =>
      Array.from(FeelsReadable.entries()).map(([value, translationKey]) => {
        return {
          label: t(translationKey),
          value,
          role: FeelColorRoles[value],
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
      <Stack.Screen options={{ title, headerLeft }} />

      <WorkoutPanes parent={<Exercise isTemplate={isTemplate} selectedID={setID} />}>
        <EditorScrollView>
          <Text className="text-xl font-bold text-content-primary">{targetExercise?.title}</Text>
          {!isTemplate && (
            <View className="flex-row flex-wrap gap-x-5 mt-2">
              <Text className="text-lg text-content-primary tabular-nums">
                {t('label.duration')}{' '}
                {duration === undefined ? '--' : t('units.seconds', { value: isTimed ? Math.round(duration) : Math.floor(duration) })}
              </Text>
              {!!liveSince && (
                <Text className="text-lg tabular-nums text-timer-rest">
                  {t('workout.rest')} {t('units.seconds', { value: timer })}
                </Text>
              )}
            </View>
          )}
          {isUnilateral && (
            <form.Field name="side">
              {(field) => (
                <View className="mt-4">
                  <Text className="text-base font-semibold text-content-primary">* {t('label.side')}</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {sideOptions.map(({ value, label }) => {
                      const selected = field.state.value === value
                      return (
                        <Pressable
                          key={value}
                          accessibilityRole="radio"
                          accessibilityLabel={label}
                          accessibilityState={{ checked: selected }}
                          onPress={() => field.handleChange(value)}
                          className={`min-h-[48px] grow flex-row items-center justify-center rounded-xl bg-surface-autocomplete px-3 py-2 border ${selected ? 'border-field-checked' : 'border-transparent'}`}
                        >
                          <View style={{ width: checkWidth }}>{selected && <Text className="text-lg text-content-primary">✓</Text>}</View>
                          <Text className="shrink text-center text-lg text-content-primary">{label}</Text>
                        </Pressable>
                      )
                    })}
                  </View>
                </View>
              )}
            </form.Field>
          )}
          {isTemplate ? (
            !isUnilateral && <Text className="mt-4 text-content-primary">{t('bodyweight.sideOnly')}</Text>
          ) : (
            <>
              {showHint && (
                <Text accessibilityLiveRegion="polite" className="mt-3 text-base text-content-primary">
                  {t(`setEntry.${suggestion.source}`)}
                </Text>
              )}
              <MetricInput form={form} suggestion={suggestion?.weight} name="weight" required={targetSet?.weight !== null} />
              {!isTimed && <MetricInput form={form} name="reps" suggestion={suggestion?.reps} required={targetSet?.reps !== null} />}
              <form.Field name="feels">
                {(field) => (
                  <View className="mt-4">
                    <Text className="text-base font-semibold text-content-primary">{t('label.feels')}</Text>
                    <View className="flex-row flex-wrap gap-2">
                      {feelingOptions.map(({ value, label, role }) => {
                        const selected = field.state.value === value
                        return (
                          <Pressable
                            key={value}
                            accessibilityRole="radio"
                            accessibilityLabel={label}
                            accessibilityState={{ checked: selected }}
                            onPress={() => field.handleChange(value)}
                            className={`min-h-[48px] grow flex-row items-center justify-center rounded-xl bg-surface-autocomplete px-3 py-2 border ${selected ? effortBorderClasses[role] : 'border-transparent'}`}
                          >
                            <View style={{ width: checkWidth }}>
                              {selected && <Text className={`text-base font-bold ${effortTextClasses[role]}`}>✓</Text>}
                            </View>
                            <Text className={`shrink text-center text-base font-bold ${effortTextClasses[role]}`}>{label}</Text>
                          </Pressable>
                        )
                      })}
                    </View>
                  </View>
                )}
              </form.Field>
              <Input form={form} name="comment" className="mt-5" label={t('label.comment')} multiline />
            </>
          )}
        </EditorScrollView>

        {!isKeyboardVisible && (
          <View className="flex-row">
            <ActionButton fillRow title={t('action.saveSet')} icon="checkmark" onPress={editSetParams} />
            <DeleteButton fillRow title={t('action.deleteSet')} onConfirm={remove} />
          </View>
        )}
      </WorkoutPanes>
    </>
  )
}
