import { useStore as useFormState } from '@tanstack/react-form'
import { Stack, useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, useWindowDimensions } from 'react-native'

import { readBodyDraft } from './body-draft'
import { BodyFields } from './body-fields'
import { EffortField } from './effort-field'
import { MetricInput } from './metric-input'
import { suggestBodySet, suggestSet } from './set-prefill'
import { SideField } from './side-field'
import { Exercise } from '../exercises/exercise'
import { setHistory } from '../exercises/set-history'
import { WorkoutPanes } from '../workout-panes'
import { EXERCISE_DETAIL_ROUTE } from '../workout-routes'

import { ActionButton } from '@/components/action-button'
import { DeleteButton } from '@/components/delete-button'
import { EditorScrollView } from '@/components/forms/editor-scroll-view'
import { Input } from '@/components/forms/input'
import { usePrefillPreference } from '@/features/settings/prefill-preference'
import { Feels, TrackingModes } from '@/global/constants'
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

interface ISetEditorProps {
  fromProgress?: boolean
  isTemplate?: boolean
  sessionID: string
  exerciseID: string
  setID: string
}

export const SetEditor = ({ sessionID, exerciseID, setID, isTemplate, fromProgress }: ISetEditorProps) => {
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

  const rate = exerciseSettings?.bodyWeightRate
  const saved = targetSet?.bodyLoad
  const usesBody = !!saved || (targetSet?.weight === undefined && typeof rate === 'number')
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
    body: saved?.body.toString(),
    kind: saved?.kind,
    amount: saved && saved.kind !== 'only' ? String(saved.amount) : undefined,
    weight: targetSet?.weight === undefined ? undefined : String(targetSet.weight ?? ''),
    reps: targetSet?.reps === undefined ? undefined : String(targetSet.reps ?? ''),
    feels: targetSet?.feels ?? Feels.Ok,
    comment: targetSet?.comment ?? '',
    side: targetSet?.side,
  })

  // Undefined means untouched. Even an empty string is a manual override.
  const draft = useFormState(form.store, (state) => state.values)
  const selectedSide = draft.side
  const suggestion = useMemo(
    () => (history && !usesBody ? suggestSet({ ...history, side: selectedSide }) : undefined),
    [history, selectedSide, usesBody],
  )
  const bodyHint = useMemo(
    () => (history && usesBody ? suggestBodySet({ ...history, side: selectedSide }) : undefined),
    [history, selectedSide, usesBody],
  )
  const kind = draft.kind ?? bodyHint?.kind ?? 'only'
  const bodyLoad = usesBody ? readBodyDraft(kind, draft.body ?? bodyHint?.body, draft.amount ?? bodyHint?.amount) : undefined
  const hints =
    suggestion && (draft.weight === undefined || (!isTimed && draft.reps === undefined))
      ? [t(`setEntry.${suggestion.source}`)]
      : (['sameSession', 'previousSession'] as const).flatMap((source) => {
          const fields = [
            bodyHint?.bodySource === source && draft.body === undefined && t('bodyweight.body'),
            bodyHint?.adjustmentSource === source && draft.kind === undefined && draft.amount === undefined && t('bodyweight.' + kind),
            bodyHint?.repsSource === source && draft.reps === undefined && t('label.reps'),
          ].filter(Boolean)
          return fields.length ? [t(`setEntry.${source}`) + ' · ' + fields.join(', ')] : []
        })

  const closeToExercise = useCallback(
    () =>
      fromProgress
        ? router.back()
        : router.dismissTo({
            pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]`,
            params: { sessionID, exerciseID },
          }),
    [router, sessionID, exerciseID, isTemplate, fromProgress],
  )
  const headerLeft = useOwnerBack(closeToExercise, { name: EXERCISE_DETAIL_ROUTE, params: { sessionID, exerciseID } }, !fromProgress)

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
    if (usesBody && !bodyLoad) return alert(t('alert.fillRequired'))
    const current = suggestion
    const { weight = current?.weight ?? '', reps = bodyHint?.reps ?? current?.reps ?? '', ...formValues } = form.state.values
    const setSchema = isTimed ? timedSetFormSchema : setFormSchema
    const result = setSchema.safeParse({
      ...formValues,
      weight: usesBody ? null : targetSet?.weight === null && !weight.trim() ? null : weight,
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
      ...(bodyLoad ? { bodyLoad } : { weight: savedWeight }),
      ...(savedReps !== undefined && { reps: savedReps }),
      ...(feels !== targetSet?.feels && { feels }),
      ...(side !== targetSet?.side && { side }),
      ...(comment !== (targetSet?.comment ?? '') && { comment: comment.trim() }),
    }

    if (editSet(sessionID, exerciseID, setID, updatedSet) !== 'success') return

    closeAfterWrite(closeToExercise)
  }, [
    t,
    isTemplate,
    suggestion,
    bodyLoad,
    usesBody,
    bodyHint,
    form,
    closeAfterWrite,
    closeToExercise,
    editSet,
    sessionID,
    exerciseID,
    setID,
    targetSet,
    isUnilateral,
    isTimed,
  ])

  const remove = () => {
    if (!sessionID || !exerciseID || !setID) return
    if (deleteSet(sessionID, exerciseID, setID) === 'success') closeAfterWrite(closeToExercise)
  }

  const number = (targetExercise?.sets?.findIndex((set) => set.id === setID) ?? -1) + 1
  const title = t('setEntry.title', { number })

  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />

      <WorkoutPanes parent={!fromProgress && <Exercise isTemplate={isTemplate} selectedID={setID} />}>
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
          {isUnilateral && <SideField form={form} checkWidth={checkWidth} />}
          {isTemplate ? (
            !isUnilateral && <Text className="mt-4 text-content-primary">{t('bodyweight.sideOnly')}</Text>
          ) : (
            <>
              {hints.length > 0 && (
                <Text accessibilityLiveRegion="polite" className="mt-3 text-base text-content-primary">
                  {hints.join('\n')}
                </Text>
              )}
              {usesBody ? (
                <BodyFields
                  form={form}
                  rate={rate}
                  kind={kind}
                  body={bodyHint?.body}
                  amount={bodyHint?.amount}
                  load={bodyLoad}
                  change={(value) => {
                    form.setFieldValue('kind', value)
                    form.setFieldValue('amount', '')
                  }}
                />
              ) : (
                <MetricInput form={form} suggestion={suggestion?.weight} name="weight" required={targetSet?.weight !== null} />
              )}
              {!isTimed && (
                <MetricInput form={form} name="reps" suggestion={bodyHint?.reps ?? suggestion?.reps} required={targetSet?.reps !== null} />
              )}
              <EffortField form={form} checkWidth={checkWidth} />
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
