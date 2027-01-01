import { useForm, useStore } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'

import { targetDraft, parseTarget } from '../set-editor/target-draft'
import { TargetFields } from '../set-editor/target-fields'

import { ActionButton } from '@/shared/components/action-button'
import { DetailsSheet } from '@/shared/components/details-sheet'
import type { TPrescription } from '@/shared/prescription'
import type { IExerciseDataProps } from '@/shared/types'

interface IProps {
  title: string
  settings?: IExerciseDataProps
  side?: boolean
  value: TPrescription
  save: (value: TPrescription) => void
  close: () => void
}

export const StageSheet = ({ title, settings, value, save, close, side = true }: IProps) => {
  const { t } = useTranslation()

  const form = useForm({ defaultValues: targetDraft(value) })
  const draft = useStore(form.store, (s) => s.values)
  const timed = settings?.trackingMode === 'Time',
    body = !!settings?.bodyWeightRate

  const submit = () => {
    const result = parseTarget(draft, timed, body)
    if (!result.success) return alert(t('plan.invalid'))

    save(result.data)
  }

  return (
    <DetailsSheet title={title} close={close}>
      <TargetFields
        form={form}
        draft={draft}
        change={(k, v) => form.setFieldValue<keyof typeof draft>(k, v)}
        body={body}
        timed={timed}
        unilateral={side && !!settings?.unilateral}
      />
      <ActionButton title={t('action.save')} icon="confirm" rounded onPress={submit} />
    </DetailsSheet>
  )
}
