import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, View } from 'react-native'

import { SelectChevron } from './select-chevron'

interface IPeriodNavigatorProps {
  label: string
  expanded: boolean
  accessibilityLabel?: string
  previousLabel: string
  nextLabel: string
  onPrevious?: () => void
  onNext?: () => void
  onSelect: () => void
}

export const PeriodNavigator = ({
  label,
  expanded,
  accessibilityLabel,
  previousLabel,
  nextLabel,
  onPrevious,
  onNext,
  onSelect,
}: IPeriodNavigatorProps) => {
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
        accessibilityState={{ expanded }}
        className="min-h-[54px] flex-1 flex-row items-center gap-1 rounded-[14px] bg-surface-menu px-[12px] py-2 active:opacity-70"
        onPress={onSelect}
      >
        <Text className="flex-1 text-center text-base font-bold tabular-nums text-content-primary">{label}</Text>
        <SelectChevron expanded={expanded} />
      </Pressable>
      {arrow('forward', nextLabel, onNext)}
    </View>
  )
}
