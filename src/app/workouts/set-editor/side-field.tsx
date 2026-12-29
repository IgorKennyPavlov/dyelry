import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import type { TFormWithField } from '@/shared/components/forms/form-types'
import { SidesReadable } from '@/shared/constants'

interface ISideFieldProps {
  form: TFormWithField
  checkWidth: number
}
export const SideField = ({ form, checkWidth }: ISideFieldProps) => {
  const { t } = useTranslation()
  const sideOptions = useMemo(
    () =>
      Array.from(SidesReadable.entries()).map(([value, translationKey]) => {
        return { label: t(translationKey), value }
      }),
    [t],
  )

  return (
    <form.Field name="side">
      {(field) => (
        <View className="mt-4">
          <Text className="text-base font-semibold text-content-primary">* {t('label.side')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {sideOptions.map(({ value, label }) => {
              const selected = field.state.value === value
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: selected }}
                  onPress={() => field.handleChange(value)}
                  className={`min-h-[48px] grow flex-row items-center justify-center rounded-xl bg-surface-autocomplete px-3 py-2 border ${selected ? 'border-field-checked' : 'border-transparent'}`}
                >
                  <View style={{ width: checkWidth }}>{selected && <Text className="text-lg text-content-primary">✓</Text>}</View>
                  <Text className="shrink text-center text-lg text-content-primary">{label}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      )}
    </form.Field>
  )
}
