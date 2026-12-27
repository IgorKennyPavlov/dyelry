import RNDateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useState, useCallback } from 'react'
import { View, Text, Pressable } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { formClasses } from '@/global/styles/form-common-styles'

interface IDatePickerProps {
  displayValue?: string
  name?: string
  value: Date
  onChange: (event: DateTimePickerEvent, date?: Date) => void
  label?: string
  className?: string
  required?: boolean
}

export const DatePicker = (props: IDatePickerProps) => {
  const { name, label, className, value, required, onChange } = props

  const displayValue = props.displayValue ?? value.toLocaleDateString('ru-RU')
  const { appearance } = useAppAppearance()
  const [showDatePicker, setShowDatePicker] = useState(false)
  const dateChangeHandler = useCallback(
    (event: DateTimePickerEvent, date?: Date) => {
      setShowDatePicker(false)
      onChange(event, date)
    },
    [onChange],
  )

  return (
    <View className={className}>
      {(label || name) && (
        <Text className={formClasses.label}>
          {required && <Text className={formClasses.required}>* </Text>}
          {label || name}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label || name || ''} ${displayValue}`}
        className={`${formClasses.field} active:bg-surface-menu`}
        onPress={() => setShowDatePicker(true)}
      >
        <Text
          className={
            props.displayValue ? 'text-content-primary text-center text-base font-semibold tabular-nums' : 'text-content-primary text-xl tabular-nums'
          }
        >
          {displayValue}
        </Text>
      </Pressable>

      {showDatePicker && <RNDateTimePicker value={value} locale="ru-RU" themeVariant={appearance} onChange={dateChangeHandler} />}
    </View>
  )
}
