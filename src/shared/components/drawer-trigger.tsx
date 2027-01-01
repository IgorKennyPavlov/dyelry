import type { ReactNode } from 'react'
import { Pressable } from 'react-native'

import { ActionIcon } from './action-icon'

interface IDrawerTriggerProps {
  expanded: boolean
  disabled?: boolean
  onPress: () => void
  accessibilityLabel?: string
  accessibilityHint?: string
  children: ReactNode
}

export const DrawerTrigger = ({ expanded, disabled = false, onPress, accessibilityLabel, accessibilityHint, children }: IDrawerTriggerProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ expanded, disabled }}
    disabled={disabled}
    accessibilityLabel={accessibilityLabel}
    accessibilityHint={accessibilityHint}
    onPress={onPress}
    className={`flex-row items-center min-h-[48px] gap-2 px-[12px] py-2 active:opacity-70 ${disabled ? 'opacity-40' : ''}`}
  >
    {children}
    <ActionIcon name={expanded ? 'arrow-up' : 'arrow-down'} size={22} />
  </Pressable>
)
