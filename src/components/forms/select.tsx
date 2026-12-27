import { Picker } from '@react-native-picker/picker'
import { View, Text } from 'react-native'

import type { TFormWithField } from './form-types'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { formClasses } from '@/global/styles/form-common-styles'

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

  return (
    <form.Field name={name}>
      {(field) => (
        <View className={className}>
          <Text className={formClasses.label}>
            {required && <Text className={formClasses.required}>* </Text>}
            {label || name}
          </Text>

          <Picker
            accessibilityLabel={label || name}
            style={{ minHeight: 54, backgroundColor: colors.surface.autocomplete, borderRadius: 14, fontSize: 20, textAlign: 'left' }}
            dropdownIconColor={colors.icon.affordance}
            itemStyle={{ color: colors.content.primary }}
            selectedValue={field.state.value}
            onValueChange={(value) => {
              field.handleChange(value)
              onValueChange?.(value)
            }}
            onBlur={field.handleBlur}
          >
            {options.map(({ value, label, color }) => (
              <Picker.Item key={label} label={label} value={value} color={color ?? colors.content.primary} />
            ))}
          </Picker>
        </View>
      )}
    </form.Field>
  )
}
