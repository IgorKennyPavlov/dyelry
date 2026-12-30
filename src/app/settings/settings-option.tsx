import Ionicons from '@expo/vector-icons/Ionicons'
import type { PropsWithChildren } from 'react'
import { Pressable, Text } from 'react-native'

interface ISettingsOptionProps extends PropsWithChildren {
  role?: 'radio' | 'switch'
  label: string
  checked: boolean
  disabled?: boolean
  onPress: () => void
}

export const SettingsOption = ({ role = 'radio', label, checked, disabled = false, onPress, children }: ISettingsOptionProps) => {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      className={`min-h-[60px] flex-row items-center gap-3 rounded-[14px] border bg-surface-menu p-3 active:opacity-70 ${checked ? 'border-field-checked' : 'border-outline-row'}`}
      onPress={onPress}
    >
      {children}
      <Text className="flex-1 text-lg font-medium text-content-primary">{label}</Text>
      {checked && <Ionicons name="checkmark-circle" className="!text-field-checked" size={22} />}
    </Pressable>
  )
}
