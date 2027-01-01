import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Text, TextInput, View } from 'react-native'

import { parseTarget } from './target-range'

import type { TMetric } from '@/app/progress/report/metric'
import { ActionButton } from '@/shared/components/action-button'
import type { TMuscle } from '@/shared/constants'
import { useUsersStore } from '@/store/users-store'
import { editTarget, type TRange, type TTargets } from '@/store/weekly-targets'

interface IEditorProps {
  owner: string
  targets: TTargets
  muscle: TMuscle
  metric: TMetric
  label: string
  cancel: () => void
}

export const TargetEditor = ({ owner, targets, muscle, metric, label, cancel }: IEditorProps) => {
  const { t } = useTranslation()
  const [original] = useState(targets)
  const range = original[muscle]?.[metric]
  const timed = metric === 'tension'
  const main = (n: number) => String(timed ? Math.floor(n / 60) : n)
  const form = useForm({
    defaultValues: {
      low: range ? main(range[0]) : '',
      high: range ? main(range[1]) : '',
      lowSeconds: range ? String(range[0] % 60) : '',
      highSeconds: range ? String(range[1] % 60) : '',
    },
  })
  const [error, setError] = useState('')
  const commit = (value?: TRange) => {
    const next = editTarget(original, muscle, metric, value)
    if (useUsersStore.getState().saveTargets(owner, original, next)) cancel()
    else setError(t('progress.writeFailed'))
  }
  const save = () => {
    Keyboard.dismiss()
    const { low, high, lowSeconds, highSeconds } = form.state.values
    const result = parseTarget(metric, low, high, lowSeconds, highSeconds)
    if (!result.success) setError(t(timed ? 'progress.invalidTime' : 'progress.invalidRange'))
    else commit(result.data)
  }
  return (
    <View className="gap-2">
      <Text className="text-base font-semibold text-content-primary">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {(['low', 'high'] as const).map((bound) => (
          <View key={bound} className="min-w-[124px] flex-1 gap-1">
            <Text className="font-semibold text-content-primary">{t('progress.' + bound)}</Text>
            <View className="flex-row gap-1">
              {(timed ? [bound, `${bound}Seconds` as const] : [bound]).map((key) => {
                const unit = key === bound ? t('progress.minUnit') : t('progress.secUnit')
                return (
                  <form.Field key={key} name={key}>
                    {(field) => (
                      <View className="flex-1">
                        {timed && <Text className="text-content-primary">{unit}</Text>}
                        <TextInput
                          accessibilityLabel={[label, t('progress.' + bound), timed ? unit : ''].join(' ')}
                          keyboardType="number-pad"
                          className="min-h-[48px] rounded-lg border border-outline-row px-1 text-center text-base text-content-primary"
                          value={field.state.value}
                          onChangeText={field.handleChange}
                          onBlur={field.handleBlur}
                        />
                      </View>
                    )}
                  </form.Field>
                )
              })}
            </View>
          </View>
        ))}
      </View>
      {!!error && (
        <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" className="text-action-danger">
          {error}
        </Text>
      )}
      <View className="flex-row gap-2">
        <ActionButton rounded fillRow icon="checkmark" title={t('action.save')} onPress={save} />
        <ActionButton rounded fillRow tone="secondary" icon="close" title={t('action.cancel')} onPress={cancel} />
      </View>
      {range && <ActionButton rounded tone="danger" icon="trash-outline" title={t('progress.removeTarget')} onPress={() => commit()} />}
    </View>
  )
}
