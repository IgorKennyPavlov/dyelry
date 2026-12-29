import { Checkbox as ExpoCheckbox } from 'expo-checkbox'
import { View, Text, Pressable } from 'react-native'

import type { TFormWithField } from './form-types'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { formClasses } from '@/shared/styles/form-common-styles'

interface ICheckboxProps {
  form: TFormWithField
  name: string
  label?: string
  className?: string
  required?: boolean
}

export const Checkbox = (props: ICheckboxProps) => {
  const { colors } = useAppAppearance()
  const { form, name, label, className, required } = props

  return (
    <form.Field name={name}>
      {(field) => (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={label || name}
          accessibilityState={{ checked: !!field.state.value }}
          onPress={() => field.handleChange(!field.state.value)}
          className={`flex-row gap-3 items-center min-h-[48px] active:opacity-70 ${className || ''}`}
        >
          <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <ExpoCheckbox
              value={field.state.value}
              onValueChange={field.handleChange}
              color={field.state.value ? colors.field.checked : colors.field.unchecked}
            />
          </View>

          <Text className={`flex-1 ${formClasses.label}`}>
            {required && <Text className={formClasses.required}>* </Text>}
            {label || name}
          </Text>
        </Pressable>
      )}
    </form.Field>
  )
}
