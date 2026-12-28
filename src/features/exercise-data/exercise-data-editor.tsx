import AntDesign from '@expo/vector-icons/AntDesign'
import { Stack, useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, View, Pressable, Text } from 'react-native'

import { MusclePicker } from './muscle-picker'

import { ActionButton } from '@/components/action-button'
import { DeleteButton } from '@/components/delete-button'
import { DestructiveDialog } from '@/components/destructive-dialog'
import { Checkbox } from '@/components/forms/checkbox'
import { EditorScrollView } from '@/components/forms/editor-scroll-view'
import { Input } from '@/components/forms/input'
import { Select } from '@/components/forms/select'
import { attempt } from '@/global/attempt'
import { getDefaultTensionPercentage, MusclesReadable, TrackingModes } from '@/global/constants'
import type { TMuscle } from '@/global/constants'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { bodyWeightRateSchema, exerciseDataFormSchema } from '@/global/schemas'
import type { IExerciseDataProps } from '@/global/types'
import { EXERCISE_DATA } from '@/store/keys'
import { previewConversion } from '@/store/persistent-store/convert-loads'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'

interface ILoadingDistributionItem {
  key: TMuscle
  value: string
}

interface IExerciseDataEditorProps {
  fromProgress?: boolean
  exerciseTitle: string
}

export const ExerciseDataEditor = ({ exerciseTitle, fromProgress }: IExerciseDataEditorProps) => {
  const router = useRouter()
  const { t, i18n } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()
  const { [EXERCISE_DATA]: exercises, addExerciseData, editExerciseData, deleteExerciseData } = useExerciseDataStore()

  const targetExerciseData = useMemo(() => {
    return Object.hasOwn(exercises, exerciseTitle) ? exercises[exerciseTitle] : undefined
  }, [exercises, exerciseTitle])

  const storedLoadingDistribution = useMemo(() => {
    return Array.from(MusclesReadable.keys()).flatMap<ILoadingDistributionItem>((key) => {
      const value = targetExerciseData?.loadingDistribution[key]
      return value === undefined ? [] : [{ key, value: String(value ?? '') }]
    })
  }, [targetExerciseData])
  const [isEditing] = useState(() => !!targetExerciseData)
  const closeToExerciseData = useCallback(() => router.dismissTo(fromProgress ? '/stats' : '/exercise-data'), [router, fromProgress])
  const headerLeft = useOwnerBack(closeToExerciseData, { name: 'index' })
  const trackingMode = targetExerciseData?.trackingMode ?? TrackingModes.Reps

  const savedRate = targetExerciseData?.bodyWeightRate
  const [preview, setPreview] = useState<ReturnType<typeof previewConversion>>()
  const { form, closeAfterWrite } = useEditorDraft({
    trackingMode,
    tensionPercentage: String(targetExerciseData?.tensionPercentage ?? getDefaultTensionPercentage(trackingMode)),
    unilateral: targetExerciseData?.unilateral ?? false,
    bodyweight: typeof savedRate === 'number',
    bodyWeightRate: String(savedRate ?? 100),
    loadingDistribution: storedLoadingDistribution,
  })

  const saveExerciseData = useCallback(() => {
    const formValues = form.state.values
    if (formValues.loadingDistribution.some(({ key, value }) => !value.trim() && targetExerciseData?.loadingDistribution[key] !== null)) {
      Alert.alert(t('alert.fillRequired'))
      return
    }
    const enabled = formValues.bodyweight
    const unchanged = typeof savedRate === 'number' && formValues.bodyWeightRate.trim() === String(savedRate)
    const parsed = bodyWeightRateSchema.safeParse(formValues.bodyWeightRate)
    if (enabled && !unchanged && !parsed.success) {
      Alert.alert(t('bodyweight.invalid'))
      return
    }
    const rate = enabled ? (unchanged ? savedRate : parsed.data) : savedRate === null ? null : undefined
    const result = exerciseDataFormSchema.safeParse({ ...formValues, bodyWeightRate: String(rate ?? '') })

    if (!result.success) {
      const issue = result.error.issues[0]
      if (issue?.path[0] === 'tensionPercentage') {
        Alert.alert(t('alert.invalidTensionPercentage'))
      } else if (issue?.message === '100PercentOverflow') {
        Alert.alert(t('alert.100PercentOverflow'))
      } else if (issue?.message === 'removeDuplicates') {
        Alert.alert(t('alert.removeDuplicates'))
      } else {
        Alert.alert(t('alert.fillRequired'))
      }
      return
    }

    const { trackingMode, tensionPercentage, unilateral, loadingDistribution } = result.data
    const distribution: IExerciseDataProps['loadingDistribution'] = {}
    loadingDistribution.forEach(({ key, value }) => {
      if (value.trim()) distribution[key] = Number(value)
      else if (targetExerciseData?.loadingDistribution[key] === null) distribution[key] = null
    })

    const changes = {
      trackingMode,
      tensionPercentage,
      ...(unilateral !== (targetExerciseData?.unilateral ?? false) && { unilateral }),
      ...(rate !== targetExerciseData?.bodyWeightRate && { bodyWeightRate: rate }),
      loadingDistribution: distribution,
    }

    if (typeof savedRate === 'number' && !enabled) {
      const pending = attempt(() => previewConversion(exerciseTitle, changes))
      if (!pending.ok) return Alert.alert(t('alert.workoutSaveFailed'))
      if (pending.value.count) {
        setPreview(pending.value)
        return
      }
    }
    const outcome = isEditing
      ? editExerciseData(exerciseTitle, changes)
      : addExerciseData(exerciseTitle, { ...changes, unilateral, bodyWeightRate: rate })
    if (outcome === 'success') closeAfterWrite(closeToExerciseData)
  }, [t, savedRate, addExerciseData, closeAfterWrite, closeToExerciseData, editExerciseData, form, isEditing, exerciseTitle, targetExerciseData])

  const removeExerciseData = useCallback(() => {
    if (deleteExerciseData(exerciseTitle) === 'success') closeAfterWrite(closeToExerciseData)
  }, [closeAfterWrite, closeToExerciseData, deleteExerciseData, exerciseTitle])

  return (
    <>
      <Stack.Screen options={{ title: t('header.exerciseData'), headerLeft }} />

      <EditorScrollView>
        <Text accessibilityRole="header" className="text-2xl font-bold text-content-primary">
          {exerciseTitle}
        </Text>
        <Text className="mt-2 text-base text-content-primary">{t('movement.history')}</Text>
        <Select
          form={form}
          name="trackingMode"
          className="mt-5"
          label={t('label.trackBy')}
          options={[
            { value: TrackingModes.Reps, label: t('tracking.reps') },
            { value: TrackingModes.Time, label: t('tracking.time') },
          ]}
          onValueChange={(mode) => {
            if (isEditing || (mode !== TrackingModes.Reps && mode !== TrackingModes.Time)) return
            if (form.getFieldMeta('tensionPercentage')?.isDirty) return
            form.setFieldValue('tensionPercentage', String(getDefaultTensionPercentage(mode)), { dontUpdateMeta: true })
          }}
        />
        <Input form={form} name="tensionPercentage" className="mt-5" label={t('label.tensionPercentage')} inputMode="decimal" required />

        <View className="mt-5">
          <Checkbox form={form} name="unilateral" label={t('label.unilateral')} />
        </View>

        <Checkbox form={form} name="bodyweight" label={t('bodyweight.enabled')} />
        <form.Subscribe selector={(state) => state.values.bodyweight}>
          {(enabled) =>
            enabled ? (
              <Input form={form} name="bodyWeightRate" className="mt-2" label={t('label.bodyWeightRate')} inputMode="decimal" required />
            ) : null
          }
        </form.Subscribe>

        <form.Field name="loadingDistribution">
          {(field) => (
            <>
              <Text accessibilityRole="header" className="mt-6 text-xl font-bold text-content-primary">
                {t('label.muscleGroup')}
              </Text>
              <Text className="mt-1 mb-3 text-base text-content-primary">{t('movement.shares')}</Text>
              {field.state.value.map(({ key }, index) => {
                const muscle = t(MusclesReadable.get(key)!)
                return (
                  <View key={key} className="flex-row items-end gap-2 mb-3">
                    <Input form={form} name={`loadingDistribution[${index}].value`} label={`${muscle} (%)`} inputMode="numeric" className="flex-1" />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('movement.removeMuscle', { muscle })}
                      className="w-[48px] min-h-[54px] items-center justify-center active:opacity-70"
                      onPress={() => field.removeValue(index)}
                    >
                      <AntDesign name="close-circle" size={26} className="!text-icon-indicator" />
                    </Pressable>
                  </View>
                )
              })}
              <MusclePicker assigned={field.state.value.map((item) => item.key)} onSelect={(key) => field.pushValue({ key, value: '0' })} />
            </>
          )}
        </form.Field>
        {targetExerciseData && (
          <View className="mt-6">
            <DeleteButton rounded title={t('movement.remove')} message={t('movement.confirm')} onConfirm={removeExerciseData} />
          </View>
        )}
      </EditorScrollView>

      {preview && (
        <DestructiveDialog
          title={t('bodyweight.title')}
          message={[
            t('bodyweight.message', {
              title: exerciseTitle,
              count: preview.count,
              sessions: preview.affected,
              rate: preview.rate,
              example: preview.example,
            }),
            ...(preview.excluded.length
              ? [
                  t('bodyweight.conversionWarning'),
                  ...preview.excluded.map(({ date, session, number, kg }) =>
                    [date?.toLocaleDateString(i18n.language), session, '#' + number, t('workout.kg', { value: Number(kg.toPrecision(12)) })]
                      .filter(Boolean)
                      .join(' · '),
                  ),
                ]
              : []),
          ].join('\n')}
          action={t('bodyweight.confirm')}
          onCancel={() => setPreview(undefined)}
          onConfirm={() => {
            setPreview(undefined)
            const result = attempt(preview.confirm)
            if (!result.ok) return Alert.alert(t('alert.workoutSaveFailed'))
            if (!result.value) return Alert.alert(t('bodyweight.changed'))
            closeAfterWrite(closeToExerciseData)
          }}
        />
      )}
      {!isKeyboardVisible && (
        <View>
          <ActionButton icon="checkmark" title={t('action.save')} onPress={saveExerciseData} />
        </View>
      )}
    </>
  )
}
