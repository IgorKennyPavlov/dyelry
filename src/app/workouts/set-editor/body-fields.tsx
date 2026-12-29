import Ionicons from '@expo/vector-icons/Ionicons'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, Text, View } from 'react-native'

import { MetricInput } from './metric-input'

import { effectiveLoad, type TAdjustment, type TBodyLoad } from '@/shared/body-load'
import type { TFormWithField } from '@/shared/components/forms/form-types'

interface IBodyFieldsProps {
  form: TFormWithField
  kind: TAdjustment
  change: (kind: TAdjustment) => void
  body?: string
  amount?: string
  load?: TBodyLoad
  rate?: number | null
}
const options = ['only', 'weighted', 'assisted'] as const
export const BodyFields = ({ form, kind, change, body, amount, load, rate }: IBodyFieldsProps) => {
  const { t, i18n } = useTranslation()
  const kg = load && effectiveLoad(load, rate)
  return (
    <>
      <MetricInput form={form} name="body" label={t('bodyweight.body')} suggestion={body} required />
      <View className="mt-4 flex-row flex-wrap gap-2">
        {options.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: kind === option }}
            onPress={() => {
              if (option !== kind) change(option)
            }}
            className={`grow min-h-[48px] justify-center rounded-xl px-3 py-2 border ${kind === option ? 'border-field-checked bg-surface-autocomplete' : 'border-transparent bg-surface-menu'}`}
          >
            <Text className="text-base text-center font-semibold text-content-primary">
              {kind === option ? '✓ ' : ''}
              {t('bodyweight.' + option)}
            </Text>
          </Pressable>
        ))}
      </View>
      {kind !== 'only' && (
        <MetricInput
          form={form}
          name="amount"
          label={t(kind === 'weighted' ? 'bodyweight.resistance' : 'bodyweight.assistance')}
          suggestion={amount}
          required
        />
      )}
      <View className="mt-3 flex-row items-center">
        <Text accessibilityLiveRegion="polite" className="flex-1 text-lg font-semibold text-content-primary">
          {typeof rate !== 'number'
            ? t('bodyweight.unavailable')
            : `${t('bodyweight.load')} (${rate}%) · ${kg === undefined ? '--' : t('workout.kg', { value: kg.toLocaleString(i18n.language, { maximumFractionDigits: 6 }) })}`}
        </Text>
        {kg !== undefined && kg < 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('bodyweight.warning')}
            className="min-h-[48px] min-w-[48px] items-center justify-center"
            onPress={() => Alert.alert(t('bodyweight.warning'), t('bodyweight.negative'))}
          >
            <Ionicons name="information-circle-outline" size={28} className="!text-action-danger" />
          </Pressable>
        )}
      </View>
    </>
  )
}
