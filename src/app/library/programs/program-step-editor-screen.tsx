import type { StaticScreenProps } from '@react-navigation/native'
import { useStore } from '@tanstack/react-form'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, Text, View, Alert, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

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
import { compatible } from '@/shared/prescription'
import { programsSchema, programTitles, type TStep } from '@/shared/programs/program'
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
    const requirements = { ...p.requirements }
    const exercises = draft.exercises.map((e, i) => {
      const title = e.title.trim()
      if (title === step.exercises[i].title) return e

      const data = configuration(settings, title)
      if (data) {
        const { trackingMode, unilateral, bodyWeightRate } = data

        Object.defineProperty(requirements, title, {
          value: { trackingMode, unilateral, bodyWeightRate: bodyWeightRate ?? undefined },
          enumerable: true,
          configurable: true,
        })
      }

      return { ...e, title, originalRequirement: undefined }
    })

    const changed: TStep = {
      ...step,
      title: draft.title.trim(),
      guidance: draft.guidance,
      restDaysAfter: draft.days === '' ? undefined : /^\d+$/.test(draft.days) ? Number(draft.days) : NaN,
      exercises,
    }

    const steps = p.steps.map((s) => (s === step ? changed : s))
    const titles = new Set(programTitles(steps))
    const next = { ...p, steps, requirements: Object.fromEntries(Object.entries(requirements).filter(([title]) => titles.has(title))) }

    const invalid = exercises.flatMap((e, i) =>
      e.sets.flatMap((s, j) => (compatible(s.prescription ?? {}, configuration(settings, e.title)) ? [] : [i + 1 + '. ' + e.title + ' #' + (j + 1)])),
    )
    if (invalid.length || !programsSchema.safeParse([next]).success) return Alert.alert(t('plan.invalid'), invalid[0] ?? t('program.stepHelp'))

    if (useProgramsStore.getState().update(p, next) === 'success') closeAfterWrite(root.goBack)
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
