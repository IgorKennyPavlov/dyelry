import AntDesign from '@expo/vector-icons/AntDesign'
import { Stack, router } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Pressable, ScrollView, Text } from 'react-native'

import { ActionButton } from '@/components/action-button'
import { Checkbox } from '@/components/forms/checkbox'
import { Input } from '@/components/forms/input'
import { Select } from '@/components/forms/select'
import { getDefaultTensionPercentage, Muscles, MusclesReadable, TrackingModes } from '@/global/constants'
import type { TMuscle } from '@/global/constants'
import { useEditorDraft } from '@/global/hooks/use-editor-draft'
import { useKeyboard } from '@/global/hooks/use-keyboard'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { exerciseDataFormSchema } from '@/global/schemas'
import type { IExerciseDataProps } from '@/global/types'
import { EXERCISE_DATA } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'

interface ILoadingDistributionItem {
  key: TMuscle
  value: string
}

interface IExerciseDataEditorProps {
  exerciseTitle: string
}

const closeToExerciseData = () => router.dismissTo('/exercise-data')

export const ExerciseDataEditor = ({ exerciseTitle }: IExerciseDataEditorProps) => {
  const { t } = useTranslation()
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
  const headerLeft = useOwnerBack(closeToExerciseData)
  const trackingMode = targetExerciseData?.trackingMode ?? TrackingModes.Reps

  const { form, closeAfterWrite } = useEditorDraft({
    trackingMode,
    tensionPercentage: String(targetExerciseData?.tensionPercentage ?? getDefaultTensionPercentage(trackingMode)),
    unilateral: targetExerciseData?.unilateral ?? false,
    bodyWeightRate: String(targetExerciseData?.bodyWeightRate ?? ''),
    loadingDistribution: storedLoadingDistribution,
  })

  const saveExerciseData = useCallback(() => {
    const formValues = form.state.values
    const result = exerciseDataFormSchema.safeParse(formValues)

    if (!result.success) {
      const issue = result.error.issues[0]
      if (issue?.path[0] === 'tensionPercentage') {
        alert(t('alert.invalidTensionPercentage'))
      } else if (issue?.message === '100PercentOverflow') {
        alert(t('alert.100PercentOverflow'))
      } else if (issue?.message === 'removeDuplicates') {
        alert(t('alert.removeDuplicates'))
      } else {
        alert(t('alert.fillRequired'))
      }
      return
    }

    const { trackingMode, tensionPercentage, unilateral, bodyWeightRate, loadingDistribution } = result.data
    const distribution: IExerciseDataProps['loadingDistribution'] = {}
    loadingDistribution.forEach(({ key, value }) => {
      if (value.trim()) distribution[key] = Number(value)
      else if (targetExerciseData?.loadingDistribution[key] === null) distribution[key] = null
    })

    const rate = bodyWeightRate.trim() ? Number(bodyWeightRate) : targetExerciseData?.bodyWeightRate === null ? null : undefined
    const changes = {
      trackingMode,
      tensionPercentage,
      ...(unilateral !== (targetExerciseData?.unilateral ?? false) && { unilateral }),
      ...(rate !== targetExerciseData?.bodyWeightRate && { bodyWeightRate: rate }),
      loadingDistribution: distribution,
    }

    const outcome = isEditing
      ? editExerciseData(exerciseTitle, changes)
      : addExerciseData(exerciseTitle, { ...changes, unilateral, bodyWeightRate: rate })
    if (outcome === 'success') closeAfterWrite(closeToExerciseData)
  }, [t, addExerciseData, closeAfterWrite, editExerciseData, form, isEditing, exerciseTitle, targetExerciseData])

  const removeExerciseData = useCallback(() => {
    if (deleteExerciseData(exerciseTitle) === 'success') closeAfterWrite(closeToExerciseData)
  }, [closeAfterWrite, deleteExerciseData, exerciseTitle])

  const title = useMemo(() => {
    return `${(isEditing ? t('action.edit') : t('action.add')).toUpperCase()} (${exerciseTitle})`
  }, [t, isEditing, exerciseTitle])

  const muscleOptions = useMemo(
    () =>
      Array.from(MusclesReadable.entries()).map(([value, translationKey]) => {
        return { label: t(translationKey), value }
      }),
    [t],
  )

  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />

      <ScrollView className="flex-1" contentContainerClassName="px-4 pb-4">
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

        <Input form={form} name="bodyWeightRate" className="mt-5" label={t('label.bodyWeightRate')} inputMode="numeric" />

        <form.Field name="loadingDistribution">
          {(field) => (
            <>
              {!!field.state.value.length && (
                <View className="mt-5 mb-3 flex-row">
                  <Text className="text-content-primary w-[40%]">{t('label.muscleGroup').toUpperCase()}</Text>
                  <Text className="text-content-primary w-[35%]">{`${t('label.loadFraction').toUpperCase()} (%)`}</Text>
                </View>
              )}

              {field.state.value.map((_item, index) => (
                <View key={index} className="flex-row">
                  <Select form={form} name={`loadingDistribution[${index}].key`} label=" " options={muscleOptions} className="w-[40%]" />

                  <Input form={form} name={`loadingDistribution[${index}].value`} label=" " inputMode="numeric" className="w-[35%]" />

                  <Pressable
                    className="w-[48px] min-h-[48px] items-center justify-center self-end mb-1 ml-auto"
                    onPress={() => form.removeFieldValue('loadingDistribution', index)}
                  >
                    <AntDesign name="close-circle" size={32} className="!text-icon-indicator" />
                  </Pressable>
                </View>
              ))}

              <View className="mt-3">
                <ActionButton
                  title={`${t('action.addMuscleGroup')}`}
                  onPress={() =>
                    form.pushFieldValue('loadingDistribution', {
                      key: Muscles.Pecs,
                      value: '0',
                    })
                  }
                />
              </View>
            </>
          )}
        </form.Field>
      </ScrollView>

      {!isKeyboardVisible && (
        <View>
          {targetExerciseData && <ActionButton title={t('action.delete')} onPress={removeExerciseData} tone="destructive" />}
          <ActionButton title={t('action.save')} onPress={saveExerciseData} />
        </View>
      )}
    </>
  )
}
