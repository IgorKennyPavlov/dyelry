import { useTranslation } from 'react-i18next'
import { Pressable, Text, TextInput, View } from 'react-native'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { ActionIcon } from '@/shared/components/action-icon'
import type { TFormWithField } from '@/shared/components/forms/form-types'
import { formClasses } from '@/shared/styles/form-common-styles'

interface IMetricInputProps {
  form: TFormWithField
  name: 'weight' | 'reps' | 'body' | 'amount'
  label?: string
  required: boolean
  suggestion?: string
}

export const MetricInput = ({ form, name, required, suggestion, label: customLabel }: IMetricInputProps) => {
  const { t, i18n } = useTranslation()
  const { appearance } = useAppAppearance()
  const weight = name !== 'reps'
  const label = customLabel ?? t(weight ? 'setEntry.weight' : 'label.reps')
  const step = weight ? 2.5 : 1
  const separator = i18n.language.startsWith('ru') ? ',' : '.'
  return (
    <form.Field name={name}>
      {(field) => {
        const value = field.state.value ?? suggestion?.replace('.', separator) ?? ''
        const adjust = (delta: number) => {
          const current = Number(value.trim().replace(',', '.'))
          if (Number.isFinite(current)) {
            const next = Math.max(0, current + delta)
            field.handleChange(String(Number(next.toPrecision(15))).replace('.', separator))
          }
        }
        return (
          <View className="mt-4">
            <Text className={formClasses.label}>
              {required && <Text className={formClasses.required}>* </Text>}
              {label}
            </Text>
            <View className="flex-row items-stretch gap-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('setEntry.decrease', { label, step: String(step).replace('.', separator) })}
                onPress={() => adjust(-step)}
                className="w-14 min-h-[56px] items-center justify-center rounded-xl bg-surface-menu active:opacity-60"
              >
                <ActionIcon name="decrease" size={26} className="!text-content-primary" />
              </Pressable>
              <TextInput
                accessibilityLabel={label}
                keyboardAppearance={appearance}
                inputMode={weight ? 'decimal' : 'numeric'}
                selectTextOnFocus
                className={`${formClasses.field} flex-1 text-center text-2xl tabular-nums text-content-primary focus:border-field-checked`}
                value={value}
                onChangeText={field.handleChange}
                onBlur={field.handleBlur}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('setEntry.increase', { label, step: String(step).replace('.', separator) })}
                onPress={() => adjust(step)}
                className="w-14 min-h-[56px] items-center justify-center rounded-xl bg-surface-menu active:opacity-60"
              >
                <ActionIcon name="increase" size={26} className="!text-content-primary" />
              </Pressable>
            </View>
          </View>
        )
      }}
    </form.Field>
  )
}
