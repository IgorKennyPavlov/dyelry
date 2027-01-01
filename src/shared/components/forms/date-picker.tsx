import RNDateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useState, useCallback, type ReactNode } from 'react'
import { View, Text, Pressable } from 'react-native'

import { SelectChevron } from '../select-chevron'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { formClasses } from '@/shared/styles/form-common-styles'

interface IDatePickerProps {
  renderTrigger?: (open: () => void, expanded: boolean) => ReactNode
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
        props.renderTrigger(open, showDatePicker)
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showDatePicker }}
          accessibilityLabel={`${label || name || ''} ${displayValue}`}
          className={`${formClasses.field} flex-row items-center gap-2 active:bg-surface-menu`}
          onPress={open}
        >
          <Text className="flex-1 text-content-primary text-xl tabular-nums">{displayValue}</Text>
          <SelectChevron expanded={showDatePicker} />
        </Pressable>
      )}

      {showDatePicker && <RNDateTimePicker value={value} locale="ru-RU" themeVariant={appearance} onChange={dateChangeHandler} />}
    </View>
  )
}
