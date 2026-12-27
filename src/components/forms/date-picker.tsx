import RNDateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useState, useCallback } from 'react'
import { View, Text, Pressable } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { formClasses } from '@/global/styles/form-common-styles'

interface IDatePickerProps {
  name?: string
  value: Date
  onChange: (event: DateTimePickerEvent, date?: Date) => void
  label?: string
  className?: string
  required?: boolean
}

export const DatePicker = (props: IDatePickerProps) => {
  const { name, label, className, value, required, onChange } = props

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
      <Text className={formClasses.label}>
        {required && <Text className={formClasses.required}>* </Text>}
        {label || name}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label || name} ${value.toLocaleDateString('ru-RU')}`}
        className={`${formClasses.field} active:bg-surface-menu`}
        onPress={() => setShowDatePicker(true)}
      >
        <Text className="text-content-primary text-xl tabular-nums">{value?.toLocaleDateString('ru-RU')}</Text>
      </Pressable>

      {showDatePicker && <RNDateTimePicker value={value} locale="ru-RU" themeVariant={appearance} onChange={dateChangeHandler} />}
    </View>
  )
}
