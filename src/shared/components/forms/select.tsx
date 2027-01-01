import { Picker } from '@react-native-picker/picker'
import { useState } from 'react'
import { Platform, View, Text } from 'react-native'

import type { TFormWithField } from './form-types'
import { SelectChevron } from '../select-chevron'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { formClasses } from '@/shared/styles/form-common-styles'

interface ISelectOption {
  label: string
  value?: string | number
  color?: string
}

interface ISelectProps {
  form: TFormWithField
  name: string
  options: ISelectOption[]
  label?: string
  className?: string
  required?: boolean
  onValueChange?: (value: ISelectOption['value']) => void
}

export const Select = (props: ISelectProps) => {
  const { form, name, label, className, options, required, onValueChange } = props

  const { colors } = useAppAppearance()
  const [expanded, setExpanded] = useState(false)

  return (
    <form.Field name={name}>
      {(field) => (
        <View className={className}>
          <Text className={formClasses.label}>
            {required && <Text className={formClasses.required}>* </Text>}
            {label || name}
          </Text>

          <View className="overflow-hidden rounded-[14px] border border-outline-field bg-surface-autocomplete">
            <Picker
              accessibilityLabel={label || name}
              style={{ minHeight: 54, backgroundColor: colors.surface.autocomplete, borderRadius: 14, fontSize: 20, textAlign: 'left' }}
              dropdownIconColor={colors.surface.autocomplete}
              itemStyle={{ color: colors.content.primary }}
              selectedValue={field.state.value}
              onValueChange={(value) => {
                field.handleChange(value)
                onValueChange?.(value)
              }}
              onFocus={() => setExpanded(true)}
              onBlur={() => {
                setExpanded(false)
                field.handleBlur()
              }}
            >
              {options.map(({ value, label, color }) => (
                <Picker.Item key={label} label={label} value={value} color={color ?? colors.content.primary} />
              ))}
            </Picker>

            {Platform.OS === 'android' && (
              <View pointerEvents="none" className="absolute right-[12px] inset-y-0 justify-center">
                <SelectChevron expanded={expanded} />
              </View>
            )}
          </View>
        </View>
      )}
    </form.Field>
  )
}
