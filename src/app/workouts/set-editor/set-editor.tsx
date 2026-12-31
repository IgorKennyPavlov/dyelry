import { useFocusEffect } from '@react-navigation/native'
import { useStore as useFormState } from '@tanstack/react-form'
import { useCallback, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, useWindowDimensions } from 'react-native'

import { PrescriptionText } from '../prescription-text'
import { RecentResults } from '../recent-results'
import type { ICopiedMetrics } from '../recent-sets'
import { useSessionNavigation } from '../use-workout-navigation'
import { readBodyDraft } from './body-draft'
import { BodyFields } from './body-fields'
import { EffortField } from './effort-field'
import { MetricInput } from './metric-input'
import { ExerciseDetail } from '../exercise-detail/exercise-detail'
import { setHistory } from '../exercise-detail/set-history'
import { WorkoutPanes } from '../workout-panes'
import type { TSetParams } from './set-params'
import { suggestBodySet, suggestSet } from './set-prefill'
import { SideField } from './side-field'
import { ChangeButton } from '../sequences/change-button'
import { reviewPosition } from '../sequences/follow'
import { ResultNavigation } from '../sequences/result-navigation'

import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { EditorScrollView } from '@/shared/components/forms/editor-scroll-view'
import { Input } from '@/shared/components/forms/input'
import { Feels, TrackingModes } from '@/shared/constants'
import { getCompletedSetSeconds, getIntervalSeconds } from '@/shared/helpers'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { useKeyboard } from '@/shared/hooks/use-keyboard'
import { configuration } from '@/shared/movements'
import { setFormSchema, timedSetFormSchema } from '@/shared/schemas'
import type { ISessionProps, IExerciseProps } from '@/shared/types'
import { useAppSettings } from '@/store/app-settings'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'

interface ISetEditorProps extends TSetParams {
  fromProgress?: boolean
}

export const SetEditor = ({ sessionID, exerciseID, setID, guided, fromProgress }: ISetEditorProps) => {
  const navigation = useSessionNavigation()
  const { fontScale } = useWindowDimensions()
  const checkWidth = 22 * fontScale
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()

  const { [EXERCISE_DATA]: exerciseData } = useExerciseDataStore()

  const { sessions, editSet, deleteSet } = useSessionsStore()
  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const [timer, setTimer] = useState(0)

  const exerciseSettings = targetExercise && configuration(exerciseData, targetExercise.title)
  const trackingMode = exerciseSettings?.trackingMode ?? TrackingModes.Reps
  const isTimed = trackingMode === TrackingModes.Time
  const row = useMemo(
    () => setHistory(targetSession, exerciseID, false, isTimed, sessions).find(({ set }) => set.id === setID),
    [targetSession, exerciseID, isTimed, sessions, setID],
  )
  const targetSet = row?.set
  const liveSince = row?.status === 'details' ? row.liveSince : undefined
  const duration = targetSet ? getCompletedSetSeconds(targetSet) : undefined

  const rate = exerciseSettings?.bodyWeightRate
  const saved = targetSet?.bodyLoad
  const usesBody = !!saved || (targetSet?.weight === undefined && typeof rate === 'number')
  const history = useMemo(
    () =>
      targetSession && targetExercise && targetSet
        ? {
            session: targetSession,
            enabled: useAppSettings.getState().settings.prefillNewSets,
            exerciseID,
            target: targetSet,
            timed: isTimed,
            unilateral: !!exerciseSettings?.unilateral,
          }
        : undefined,
    [targetSession, targetExercise, targetSet, exerciseID, isTimed, exerciseSettings],
  )
  const { form, closeAfterWrite } = useEditorDraft(
    {
      body: saved?.body.toString(),
      kind: saved?.kind,
      amount: saved && saved.kind !== 'only' ? String(saved.amount) : undefined,
      weight: targetSet?.weight === undefined ? undefined : String(targetSet.weight ?? ''),
      reps: targetSet?.reps === undefined ? undefined : String(targetSet.reps ?? ''),
      feels: targetSet?.feels ?? Feels.Ok,
      comment: targetSet?.comment ?? '',
      side: targetSet?.side,
    },
    () => [targetExercise?.title ?? ''],
  )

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
  const plan = targetSet?.prescription
  const weights = suggestion?.weight !== undefined && draft.weight === undefined && t('setEntry.weight')
  const reps = (bodyHint?.reps ?? suggestion?.reps) !== undefined && draft.reps === undefined && t('label.reps')
  const adjustment = bodyHint?.kind && draft.kind === undefined && draft.amount === undefined && t('bodyweight.' + kind)
  const byPlan = [typeof plan?.weight === 'number' && weights, typeof plan?.reps === 'number' && reps, plan?.bodyLoad && adjustment].filter(Boolean)
  const exerciseFields = [
    typeof plan?.weight !== 'number' && weights,
    typeof plan?.reps !== 'number' && reps,
    !plan?.bodyLoad && adjustment,
    plan?.bodyLoad &&
      plan.bodyLoad.kind !== 'only' &&
      Array.isArray(plan.bodyLoad.amount) &&
      bodyHint?.amount !== undefined &&
      draft.amount === undefined &&
      t('plan.amount'),
  ].filter(Boolean)
  const [copied, setCopied] = useState<ICopiedMetrics>({})
  const historyTarget = useMemo(() => ({ sessionID, exerciseID, setID, start: targetSet?.start }), [sessionID, exerciseID, setID, targetSet?.start])
  const applyHistory = (next: ICopiedMetrics) => {
    if (next.kind !== undefined) {
      form.setFieldValue('kind', next.kind)
      form.setFieldValue('amount', next.amount)
    }
    if (next.weight !== undefined) form.setFieldValue('weight', next.weight)
    if (next.reps !== undefined) form.setFieldValue('reps', next.reps)
    setCopied((old) => ({ ...old, ...next }))
  }
  const copiedFields = [
    copied.weight !== undefined && draft.weight === copied.weight && t('setEntry.weight'),
    copied.reps !== undefined && draft.reps === copied.reps && t('label.reps'),
    copied.kind && draft.kind === copied.kind && draft.amount === copied.amount && t('bodyweight.' + copied.kind),
  ].filter(Boolean)
  const hints = [
    copiedFields.length > 0 && t('recent.copied') + ' · ' + copiedFields.join(', '),
    byPlan.length > 0 && t('plan.source') + ' · ' + byPlan.join(', '),
    bodyHint?.body !== undefined && draft.body === undefined && t('setEntry.sameSession') + ' · ' + t('bodyweight.body'),
    exerciseFields.length > 0 && t('setEntry.sameExercise') + ' · ' + exerciseFields.join(', '),
  ].filter(Boolean)

  const review = reviewPosition(targetSession, { exerciseID, setID }, exerciseData)
  const following = guided ? review?.remaining[0] : undefined
  const closeToExercise = navigation.goBack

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

    closeAfterWrite(() => {
      if (following) navigation.replace('EditSet', { sessionID, exerciseID: following.exerciseID, setID: following.setID, guided: true })
      else if (guided && review?.next) navigation.replace('RunSequence', { sessionID, sequenceID: review.seq.id })
      else closeToExercise()
    })
  }, [
    guided,
    following,
    review,
    navigation,
    t,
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

  const remove = (dissolve: string[]) => {
    if (!sessionID || !exerciseID || !setID) return
    if (deleteSet(sessionID, exerciseID, setID, dissolve) === 'success') closeAfterWrite(closeToExercise)
  }

  const number = (targetExercise?.sets?.findIndex((set) => set.id === setID) ?? -1) + 1
  const title = t('setEntry.title', { number })

  useScreenTitle(title)
  return (
    <>
      <WorkoutPanes parent={!fromProgress && <ExerciseDetail sessionID={sessionID} exerciseID={exerciseID} selectedID={setID} />}>
        <EditorScrollView>
          {!fromProgress && review && <ResultNavigation review={review} sessionID={sessionID} guided={guided} />}
          <Text className="text-xl font-bold text-content-primary">{targetExercise?.title}</Text>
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
          <PrescriptionText value={plan} />
          {targetExercise && targetSet?.end && (
            <RecentResults title={targetExercise.title} target={historyTarget} timed={isTimed} body={usesBody} copy={applyHistory} />
          )}
          {isUnilateral && <SideField form={form} checkWidth={checkWidth} />}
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
            {!isTimed && <MetricInput form={form} name="reps" suggestion={bodyHint?.reps ?? suggestion?.reps} required={targetSet?.reps !== null} />}
            <EffortField form={form} checkWidth={checkWidth} />
            <Input form={form} name="comment" className="mt-5" label={t('label.comment')} multiline />
          </>
        </EditorScrollView>

        {!isKeyboardVisible && (
          <View className="flex-row">
            <ActionButton fillRow title={t(following ? 'sequence.saveNext' : 'action.saveSet')} icon="checkmark" onPress={editSetParams} />
            <ChangeButton workout={targetSession} remove={{ exerciseID, setID }} fillRow title={t('action.deleteSet')} onConfirm={remove} />
          </View>
        )}
      </WorkoutPanes>
    </>
  )
}
