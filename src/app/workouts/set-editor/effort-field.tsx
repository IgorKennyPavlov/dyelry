import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { effortTextClasses } from '../effort-styles'

import type { TFormWithField } from '@/shared/components/forms/form-types'
import { FeelsReadable, FeelColorRoles } from '@/shared/constants'

interface IEffortFieldProps {
  form: TFormWithField
  checkWidth: number
}
const effortBorderClasses = {
  nothing: 'border-effort-nothing',
  easy: 'border-effort-easy',
  ok: 'border-effort-ok',
  hard: 'border-effort-hard',
  failed: 'border-effort-failed',
}

export const EffortField = ({ form, checkWidth }: IEffortFieldProps) => {
  const { t } = useTranslation()
  const feelingOptions = useMemo(
    () =>
      Array.from(FeelsReadable.entries()).map(([value, translationKey]) => {
        return {
          label: t(translationKey),
          value,
          role: FeelColorRoles[value],
        }
      }),
    [t],
  )

  return (
    <form.Field name="feels">
      {(field) => (
        <View className="mt-4">
          <Text className="text-base font-semibold text-content-primary">{t('label.feels')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {feelingOptions.map(({ value, label, role }) => {
              const selected = field.state.value === value
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: selected }}
                  onPress={() => field.handleChange(value)}
                  className={`min-h-[48px] grow flex-row items-center justify-center rounded-xl bg-surface-autocomplete px-3 py-2 border ${selected ? effortBorderClasses[role] : 'border-transparent'}`}
                >
                  <View style={{ width: checkWidth }}>{selected && <Text className={`text-base font-bold ${effortTextClasses[role]}`}>✓</Text>}</View>
                  <Text className={`shrink text-center text-base font-bold ${effortTextClasses[role]}`}>{label}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      )}
    </form.Field>
  )
}
