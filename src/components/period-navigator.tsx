import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, View } from 'react-native'

interface IPeriodNavigatorProps {
  label: string
  accessibilityLabel?: string
  previousLabel: string
  nextLabel: string
  onPrevious?: () => void
  onNext?: () => void
  onSelect: () => void
}

export const PeriodNavigator = ({ label, accessibilityLabel, previousLabel, nextLabel, onPrevious, onNext, onSelect }: IPeriodNavigatorProps) => {
  const arrow = (direction: 'back' | 'forward', name: string, onPress?: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={!onPress}
      accessibilityState={{ disabled: !onPress }}
      onPress={onPress}
      className={`w-[48px] items-center justify-center rounded-[14px] bg-surface-menu active:opacity-70 ${onPress ? '' : 'opacity-40'}`}
    >
      <Ionicons name={direction === 'back' ? 'chevron-back' : 'chevron-forward'} size={24} className="!text-icon-affordance" />
    </Pressable>
  )
  return (
    <View className="flex-row gap-1">
      {arrow('back', previousLabel, onPrevious)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        className="min-h-[54px] flex-1 flex-row items-center justify-center gap-1 rounded-[14px] bg-surface-menu px-2 py-2 active:opacity-70"
        onPress={onSelect}
      >
        <Text className="shrink text-center text-base font-bold tabular-nums text-content-primary">{label}</Text>
        <Ionicons name="chevron-down" size={20} className="!text-icon-affordance" />
      </Pressable>
      {arrow('forward', nextLabel, onNext)}
    </View>
  )
}
