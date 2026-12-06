import { Picker } from '@react-native-picker/picker'
import { View, Text, type TextStyle } from 'react-native'

import type { TFormWithField } from './form-types'
import { formClasses } from '../../global/styles/form-common-styles'

interface ISelectOption {
  label: string
  value?: string | number
  style?: TextStyle
}

interface ISelectProps {
  form: TFormWithField
  name: string
  options: ISelectOption[]
  label?: string
  className?: string
  required?: boolean
}

export const Select = (props: ISelectProps) => {
  const { form, name, label, className, options, required } = props

  return (
    <form.Field name={name}>
      {(field) => (
        <View className={className}>
          <Text className={formClasses.label}>
            {required && <Text className={formClasses.required}>* </Text>}
            {label || name}
          </Text>

          <Picker
            style={{ minHeight: 44, fontSize: 20, textAlign: 'left' }}
            selectedValue={field.state.value}
            onValueChange={field.handleChange}
            onBlur={field.handleBlur}
          >
            {options.map(({ value, label, style }) => (
              <Picker.Item style={style} key={label} label={label} value={value} />
            ))}
          </Picker>
        </View>
      )}
    </form.Field>
  )
}
