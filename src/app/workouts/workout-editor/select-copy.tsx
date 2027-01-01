import { useStore, useForm } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'
import { Pressable, Text } from 'react-native'
import { z } from 'zod'

import { Choice } from '../choice'
import { recordedTargets, type ICopyOptions, type TCopyTargets } from '../copy-to-template'

import { ActionButton } from '@/shared/components/action-button'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { configuration } from '@/shared/movements'
import type { ISessionProps } from '@/shared/types'
import { useExerciseDataStore } from '@/store/exercise-data-store'

interface IProps {
  source: ISessionProps
  close: () => void
  save: (options: ICopyOptions) => void
}
export const SelectCopy = ({ source, close, save }: IProps) => {
  const { t } = useTranslation()
  const settings = useExerciseDataStore((s) => s.exerciseData)
  const exercises = source.exercises ?? []
  const form = useForm({ defaultValues: { selected: exercises.map((e) => e.id), choice: undefined as TCopyTargets | undefined } })
  const { selected, choice } = useStore(form.store, (s) => s.values)
  const items = exercises.filter((e) => selected.includes(e.id))
  const original = source.guidance || items.some((e) => e.guidance || e.sets?.some((s) => s.prescription))
  const available: TCopyTargets[] = ['structure']
  if (original) available.push('original')
  if (items.some((e) => e.sets?.some((s) => recordedTargets(s, configuration(settings, e.title)?.trackingMode === 'Time'))))
    available.push('recorded')
  const mode = choice && available.includes(choice) ? choice : original ? 'original' : 'structure'
  const submit = () => {
    if (
      z
        .array(z.string())
        .min(exercises.length ? 1 : 0)
        .safeParse(selected).success
    )
      save({ mode, selected, settings })
  }
  return (
    <DetailsSheet title={t('plan.select')} close={close}>
      {exercises.map((e, i) => (
        <Pressable
          key={e.id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected.includes(e.id) }}
          className="min-h-[48px] justify-center border-b border-outline-row"
          onPress={() => form.setFieldValue('selected', selected.includes(e.id) ? selected.filter((id) => id !== e.id) : [...selected, e.id])}
        >
          <Text className="text-base font-semibold text-content-primary">
            {selected.includes(e.id) ? '☑ ' : '☐ '}
            {i + 1}. {e.title}
          </Text>
        </Pressable>
      ))}
      {available.length > 1 && (
        <Choice
          label={t('plan.title')}
          choices={available}
          text={(m) => t('plan.' + m)}
          value={mode}
          onChange={(m) => form.setFieldValue('choice', m)}
        />
      )}
      <ActionButton rounded icon="add" title={t('plan.save')} onPress={submit} disabled={!!exercises.length && !selected.length} />
    </DetailsSheet>
  )
}
