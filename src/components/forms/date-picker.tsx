import RNDateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useState, useCallback, type ReactNode } from 'react'
import { View, Text, Pressable } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { formClasses } from '@/global/styles/form-common-styles'

interface IDatePickerProps {
  renderTrigger?: (open: () => void) => ReactNode
  name?: string
  value: Date
  onChange: (event: DateTimePickerEvent, date?: Date) => void
  label?: string
  className?: string
  required?: boolean
}

export const DatePicker = (props: IDatePickerProps) => {
  const { name, label, className, value, required, onChange } = props

  const displayValue = value.toLocaleDateString('ru-RU')
  const { appearance } = useAppAppearance()
  const [showDatePicker, setShowDatePicker] = useState(false)
  const dateChangeHandler = useCallback(
    (event: DateTimePickerEvent, date?: Date) => {
      setShowDatePicker(false)
      onChange(event, date)
    },
    [onChange],
  )

  const open = () => setShowDatePicker(true)

  return (
    <View className={className}>
      {(label || name) && (
        <Text className={formClasses.label}>
          {required && <Text className={formClasses.required}>* </Text>}
          {label || name}
        </Text>
      )}

      {props.renderTrigger ? (
        props.renderTrigger(open)
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label || name || ''} ${displayValue}`}
          className={`${formClasses.field} active:bg-surface-menu`}
          onPress={open}
        >
          <Text className="text-content-primary text-xl tabular-nums">{displayValue}</Text>
        </Pressable>
      )}

      {showDatePicker && <RNDateTimePicker value={value} locale="ru-RU" themeVariant={appearance} onChange={dateChangeHandler} />}
    </View>
  )
}
