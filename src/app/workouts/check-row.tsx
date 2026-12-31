import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text } from 'react-native'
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
    <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} className="!text-icon-indicator" accessible={false} />
    <Text className="font-semibold text-base text-content-primary shrink">{label}</Text>
  </Pressable>
)
