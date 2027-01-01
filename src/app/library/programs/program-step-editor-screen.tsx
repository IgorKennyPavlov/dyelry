import type { StaticScreenProps } from '@react-navigation/native'
import { useStore } from '@tanstack/react-form'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, Text, View, Alert, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { editStep, invalidSetLabel } from './edit-step'
import { useProgram, type TStepParams } from './use-program'

import { useMovementNames } from '@/app/use-movement-names'
import { useRootNavigation } from '@/app/use-root-navigation'
import { PrescriptionText } from '@/app/workouts/prescription-text'
import { StageSheet } from '@/app/workouts/sequences/stage-sheet'
import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { configuration } from '@/shared/movements'
import { programsSchema } from '@/shared/programs/program'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useProgramsStore } from '@/store/programs-store'

export const ProgramStepEditorScreen = ({ route }: StaticScreenProps<TStepParams>) => {
  const { t } = useTranslation()
  const root = useRootNavigation()
  const p = useProgram(route.params)
  const step = p?.steps.find((s) => s.id === route.params.stepID)

  const names = useMovementNames()
  const settings = useExerciseDataStore((s) => s.exerciseData)
  const [editing, edit] = useState<[number, number]>()

  const { form, closeAfterWrite } = useEditorDraft({
    title: step?.title ?? '',
    guidance: step?.guidance ?? '',
    days: String(step?.restDaysAfter ?? ''),
    exercises: step?.exercises.map((e) => ({ ...e, guidance: e.guidance ?? '' })) ?? [],
  })
  const draft = useStore(form.store, (s) => s.values)

  if (!p || !step) return null

  const exercise = editing && draft.exercises[editing[0]]

  const submit = () => {
    const invalid = invalidSetLabel(draft.exercises, settings)
    if (invalid) return Alert.alert(t('plan.invalid'), invalid)

    const next = editStep(p, step, draft, settings)
    if (!programsSchema.safeParse([next]).success) return Alert.alert(t('plan.invalid'), t('program.stepHelp'))

    if (useProgramsStore.getState().saveStep(p, next) === 'success') closeAfterWrite(root.goBack)
  }

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerClassName="p-4 gap-4" keyboardShouldPersistTaps="handled">
        <Input name="title" label={t('label.title')} required form={form} />
        <Input name="guidance" label={t('plan.instruction')} multiline form={form} />
        <Input name="days" inputMode="numeric" label={t('program.gap')} form={form} />

        {draft.exercises.map((e, i) => (
          <View key={e.id} className="pt-3 gap-3 border-t border-outline-field">
            <Input name={`exercises[${i}].title`} label={t('program.movement') + ' ' + (i + 1)} required form={form} autocomplete={names} />
            <Input name={`exercises[${i}].guidance`} label={t('plan.instruction')} form={form} />

            {e.sets.map((s, j) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                className="p-3 gap-2 rounded-xl bg-action-secondary flex-row min-h-[56px] items-center"
                onPress={() => edit([i, j])}
              >
                <Text className="text-base text-content-primary">{j + 1}.</Text>
                <View className="flex-1">
                  {s.prescription ? (
                    <PrescriptionText value={s.prescription} />
                  ) : (
                    <Text className="text-base text-content-primary">{t('program.open')}</Text>
                  )}
                </View>
                <ActionIcon name="edit" size={26} />
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
      <ActionButton title={t('action.save')} icon="confirm" onPress={submit} />

      {editing && exercise && (
        <StageSheet
          title={exercise.title + ' #' + (editing[1] + 1)}
          value={exercise.sets[editing[1]].prescription ?? {}}
          settings={configuration(settings, exercise.title.trim())}
          close={() => edit(undefined)}
          save={(v) => {
            form.setFieldValue(`exercises[${editing[0]}].sets[${editing[1]}]`, {
              id: exercise.sets[editing[1]].id,
              side: v.side,
              prescription: Object.keys(v).length ? v : undefined,
            })

            edit(undefined)
          }}
        />
      )}
    </SafeAreaView>
  )
}
