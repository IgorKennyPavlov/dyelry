import { Picker } from '@react-native-picker/picker'
import { cssInterop } from 'nativewind'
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
}

const StyledPicker = cssInterop(Picker, { className: 'style' })

export const Select = (props: ISelectProps) => {
  const { form, name, label, className, options, required } = props

  const { colors } = useAppAppearance()

  return (
    <form.Field name={name}>
      {(field) => (
        <View className={className}>
          <Text className={formClasses.label}>
            {required && <Text className={formClasses.required}>* </Text>}
            {label || name}
          </Text>

          <StyledPicker
            className="min-h-[44px] text-[20px] text-left"
            dropdownIconColor={colors.icon.affordance}
            itemStyle={{ color: colors.content.primary }}
            selectedValue={field.state.value}
            onValueChange={field.handleChange}
            onBlur={field.handleBlur}
          >
            {options.map(({ value, label, color }) => (
              <Picker.Item key={label} label={label} value={value} color={color ?? colors.content.primary} />
            ))}
          </StyledPicker>
        </View>
      )}
    </form.Field>
  )
}
