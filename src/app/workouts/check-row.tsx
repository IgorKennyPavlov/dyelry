import { Pressable, Text } from 'react-native'

import { ActionIcon } from '@/shared/components/action-icon'

interface IProps {
  label: string
  checked: boolean
  disabled?: boolean
  toggle: () => void
}

export const CheckRow = ({ label, checked, disabled, toggle }: IProps) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityLabel={label}
    accessibilityState={{ checked, disabled }}
    disabled={disabled}
    onPress={toggle}
    className="flex-row gap-2 min-h-[48px] items-center grow shrink py-2"
  >
    <ActionIcon name={checked ? 'checked' : 'unchecked'} size={24} className="!text-icon-indicator" />
    <Text className="font-semibold text-base text-content-primary shrink">{label}</Text>
  </Pressable>
)
