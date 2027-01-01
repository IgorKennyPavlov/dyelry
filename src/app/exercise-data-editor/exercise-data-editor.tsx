import AntDesign from '@expo/vector-icons/AntDesign'
import { type StaticParamList, useNavigation, type StaticScreenProps } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useStore as useFormState } from '@tanstack/react-form'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, View, Pressable, Text } from 'react-native'

import { ChangeReview } from './change-review'
import { ImpactList } from './impact-list'
import { MusclePicker } from './muscle-picker'
import { OriginalValues } from './original-values'
import { parseSettings, type ILoadingDistributionItem } from './settings-draft'
import { useMovementTitle } from './use-movement-title'

import type { ExercisesStack } from '@/app/library/exercises/exercises-stack'
import { useScreenTitle } from '@/app/use-screen-title'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { Checkbox } from '@/shared/components/forms/checkbox'
import { EditorScrollView } from '@/shared/components/forms/editor-scroll-view'
import { Input } from '@/shared/components/forms/input'
import { Select } from '@/shared/components/forms/select'
import { getDefaultTensionPercentage, MusclesReadable, TrackingModes } from '@/shared/constants'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { useKeyboard } from '@/shared/hooks/use-keyboard'
import { movementImpact } from '@/shared/movement-impact'
import type { TComparison, TSavedMovement } from '@/shared/movements'
import { configuration } from '@/shared/movements'
import { previewMovement, type TMovementReview } from '@/store/convert-loads'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA } from '@/store/keys'
import { useProgramsStore } from '@/store/programs-store'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

type TExerciseDataParams = { exerciseTitle: string; library?: boolean; destination?: string; preferred?: string }
export const ExerciseDataEditor = ({ route }: StaticScreenProps<TExerciseDataParams>) => {
  const { destination, preferred, library } = route.params
  const exerciseTitle = useMovementTitle(route.params.exerciseTitle)
  const navigation = useNavigation<NativeStackNavigationProp<StaticParamList<typeof ExercisesStack>>>()
  const { t } = useTranslation()
  const { isKeyboardVisible } = useKeyboard()
  const exercises = useExerciseDataStore((s) => s[EXERCISE_DATA])
  const sessions = useSessionsStore((s) => s.sessions)
  const programs = useProgramsStore((s) => s.programs)
  const templates = useTemplatesStore((s) => s.templates)

  const targetExerciseData = configuration(exercises, preferred ?? exerciseTitle)
  const original: TComparison | undefined = destination
    ? [
        { title: exerciseTitle, settings: configuration(exercises, exerciseTitle) },
        { title: destination, settings: configuration(exercises, destination) },
      ]
    : undefined

  const storedLoadingDistribution = useMemo(() => {
    return Array.from(MusclesReadable.keys()).flatMap<ILoadingDistributionItem>((key) => {
      const value = targetExerciseData?.loadingDistribution[key]
      return value === undefined ? [] : [{ key, value: String(value ?? '') }]
    })
  }, [targetExerciseData])
  const [isEditing] = useState(() => !!targetExerciseData)
  const closeToExerciseData = navigation.goBack
  useScreenTitle(t(destination ? 'rename.review' : 'header.exerciseData'))
  const trackingMode = targetExerciseData?.trackingMode ?? TrackingModes.Reps

  const savedRate = targetExerciseData?.bodyWeightRate
  const [preview, setPreview] = useState<TMovementReview>()
  const { form, closeAfterWrite, owner, hasChanges } = useEditorDraft(
    {
      trackingMode,
      tensionPercentage: String(targetExerciseData?.tensionPercentage ?? getDefaultTensionPercentage(trackingMode)),
      unilateral: targetExerciseData?.unilateral ?? false,
      bodyweight: typeof savedRate === 'number',
      bodyWeightRate: String(savedRate ?? 100),
      loadingDistribution: storedLoadingDistribution,
    },
    () => [exerciseTitle, destination ?? exerciseTitle],
    !!destination,
  )
  const values = useFormState(form.store, (s) => s.values)
  const parsed = useMemo(() => parseSettings(values, targetExerciseData), [values, targetExerciseData])
  const impact = useMemo(
    () =>
      movementImpact(
        { sessions, templates, exerciseData: exercises },
        { source: exerciseTitle, destination, merge: !!destination, result: typeof parsed === 'string' ? targetExerciseData : parsed },
      ),
    [exerciseTitle, destination, sessions, templates, exercises, parsed, targetExerciseData],
  )
  const finish = () => {
    setPreview(undefined)
    closeAfterWrite(closeToExerciseData)
  }
  const apply = (result?: TSavedMovement) => {
    const pending = previewMovement({ source: exerciseTitle, destination, merge: !!destination, result }, owner)
    if (destination || !result || pending.impact.destructive || pending.blocked()) return setPreview(pending)
    const saved = attempt(pending.confirm)
    if (!saved.ok || !saved.value) return Alert.alert(t('alert.workoutSaveFailed'))
    finish()
  }
  const saveExerciseData = () => (typeof parsed === 'string' ? Alert.alert(t(parsed)) : apply(parsed))
  const retained = Object.hasOwn(exercises, exerciseTitle)
  const removeLabel = !impact.occurrences ? 'movement.remove' : targetExerciseData ? 'impact.remove' : 'impact.forget'
  return (
    <>
      <EditorScrollView>
        <Text accessibilityRole="header" className="text-2xl font-bold text-content-primary">
          {destination ? exerciseTitle + ' → ' + destination : exerciseTitle}
        </Text>
        {library && !hasChanges && (
          <View className="mt-3">
            <ActionButton
              rounded
              tone="secondary"
              icon="git-merge-outline"
              title={t('rename.title')}
              onPress={() => navigation.replace('RenameMovement', { source: exerciseTitle })}
            />
          </View>
        )}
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
        <OriginalValues original={original} value={(s) => t(s.trackingMode === 'Time' ? 'tracking.time' : 'tracking.reps')} />
        <Input form={form} name="tensionPercentage" className="mt-5" label={t('label.tensionPercentage')} inputMode="decimal" required />

        <OriginalValues original={original} value={(s) => s.tensionPercentage + '%'} />
        <View className="mt-5">
          <Checkbox form={form} name="unilateral" label={t('label.unilateral')} />
        </View>

        <OriginalValues original={original} value={(s) => t(s.unilateral ? 'label.unilateral' : 'library.bilateral')} />
        <Checkbox form={form} name="bodyweight" label={t('bodyweight.enabled')} />
        <form.Subscribe selector={(state) => state.values.bodyweight}>
          {(enabled) =>
            enabled ? (
              <Input form={form} name="bodyWeightRate" className="mt-2" label={t('label.bodyWeightRate')} inputMode="decimal" required />
            ) : null
          }
        </form.Subscribe>

        <OriginalValues
          original={original}
          value={(s) => (typeof s.bodyWeightRate === 'number' ? t('rename.body', { value: s.bodyWeightRate }) : t('setEntry.weight'))}
        />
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
                  <View key={key} className="mb-3">
                    <View className="flex-row items-end gap-2">
                      <Input
                        form={form}
                        name={`loadingDistribution[${index}].value`}
                        label={`${muscle} (%)`}
                        inputMode="numeric"
                        className="flex-1"
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('movement.removeMuscle', { muscle })}
                        className="w-[48px] min-h-[54px] items-center justify-center active:opacity-70"
                        onPress={() => field.removeValue(index)}
                      >
                        <AntDesign name="close-circle" size={26} className="!text-icon-indicator" />
                      </Pressable>
                    </View>
                    <OriginalValues
                      original={original}
                      value={(s) => {
                        const v = s.loadingDistribution[key]
                        return v === undefined ? '-' : v === null ? '' : v + '%'
                      }}
                    />
                  </View>
                )
              })}
              {original &&
                Array.from(MusclesReadable)
                  .filter(
                    ([key]) =>
                      !field.state.value.some((item) => item.key === key) &&
                      original.some((item) => item.settings?.loadingDistribution[key] !== undefined),
                  )
                  .map(([key, label]) => (
                    <View key={key}>
                      <Text className="text-base text-content-primary font-semibold">{t(label)}</Text>
                      <OriginalValues
                        original={original}
                        value={(s) => {
                          const v = s.loadingDistribution[key]
                          return v === undefined ? '-' : v === null ? '' : v + '%'
                        }}
                      />
                    </View>
                  ))}
              <MusclePicker assigned={field.state.value.map((item) => item.key)} onSelect={(key) => field.pushValue({ key, value: '0' })} />
            </>
          )}
        </form.Field>
        <View className="mt-5 gap-3">
          {(hasChanges || destination) && typeof parsed !== 'string' && !!impact.recorded && (
            <Text className="text-base text-content-primary">
              {t('impact.recalculate')} {t('impact.history')} · {impact.recorded}
            </Text>
          )}
          {(hasChanges || destination) && typeof parsed !== 'string' && <ImpactList impact={impact} />}
          {!destination && !hasChanges && retained && (
            <ActionButton rounded tone="danger" icon="trash-outline" title={t(removeLabel)} onPress={() => apply()} />
          )}
          {!destination &&
            !hasChanges &&
            !retained &&
            (!!impact.occurrences || programs.some((p) => p.steps.some((s) => s.exercises.some((e) => e.title === exerciseTitle)))) && (
              <ActionButton rounded tone="secondary" icon="bookmark-outline" title={t('impact.retained')} onPress={() => apply({ nameOnly: true })} />
            )}
        </View>
      </EditorScrollView>
      {preview && <ChangeReview review={preview} cancel={() => setPreview(undefined)} finish={finish} />}
      {!isKeyboardVisible && (
        <View>
          <ActionButton icon="checkmark" title={t(destination ? 'rename.review' : 'action.save')} onPress={saveExerciseData} />
        </View>
      )}
    </>
  )
}
