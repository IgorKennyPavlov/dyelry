import { Checkbox as ExpoCheckbox } from 'expo-checkbox'
import { View, Text } from 'react-native'

import type { TFormWithField } from './form-types'
import { formClasses } from '../../global/styles/form-common-styles'

interface ICheckboxProps {
  form: TFormWithField
  name: string
  label?: string
  className?: string
  required?: boolean
}

export const Checkbox = (props: ICheckboxProps) => {
  const { form, name, label, className, required } = props

  return (
    <form.Field name={name}>
      {(field) => (
        <View className={`flex-row gap-3 items-center h-11 ${className || ''}`}>
          <ExpoCheckbox value={field.state.value} onValueChange={field.handleChange} color={field.state.value ? '#4630EB' : undefined} />

          <Text className={formClasses.label}>
            {required && <Text className={formClasses.required}>* </Text>}
            {label || name}
          </Text>
        </View>
      )}
    </form.Field>
  )
}
