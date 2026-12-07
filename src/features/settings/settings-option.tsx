import Ionicons from '@expo/vector-icons/Ionicons'
import type { PropsWithChildren } from 'react'
import { Pressable, Text } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'

interface ISettingsOptionProps extends PropsWithChildren {
  label: string
  checked: boolean
  disabled: boolean
  onPress: () => void
}

export const SettingsOption = ({ label, checked, disabled, onPress, children }: ISettingsOptionProps) => {
  const { colors } = useAppAppearance()
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      className="min-h-12 flex-row items-center gap-3 rounded-lg border border-outline-separator bg-surface-autocomplete px-3"
      onPress={onPress}
    >
      {children}
      <Text className="flex-1 text-base text-content-primary">{label}</Text>
      {checked && <Ionicons name="checkmark-circle" color={colors.field.checked} size={22} />}
    </Pressable>
  )
}
