import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { View, type TextInputProps } from 'react-native'

import { TextField } from './text-field'

interface ISearchFieldProps extends Pick<TextInputProps, 'autoFocus' | 'onTouchStart'> {
  label: string
  hint?: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  action?: ReactNode
  className?: string
}

export const SearchField = ({ label, hint, placeholder = label, value, onChange, action, className = '', ...input }: ISearchFieldProps) => {
  const { t } = useTranslation()
  const clear = value ? { label: t('action.clearSearch'), onPress: () => onChange('') } : undefined

  return (
    <View className={`flex-row gap-2 ${className}`}>
      <View className="flex-1">
        <TextField
          {...input}
          search
          accessibilityLabel={label}
          accessibilityHint={hint}
          placeholder={placeholder}
          value={value}
          onChangeText={onChange}
          returnKeyType="search"
          clear={clear}
        />
      </View>
      {action}
    </View>
  )
}
