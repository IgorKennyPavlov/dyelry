import type { ReactNode } from 'react'
import { Pressable } from 'react-native'

import { ActionIcon } from './action-icon'

interface IDrawerTriggerProps {
  expanded: boolean
  onPress: () => void
  accessibilityLabel?: string
  accessibilityHint?: string
  children: ReactNode
}

export const DrawerTrigger = ({ expanded, onPress, accessibilityLabel, accessibilityHint, children }: IDrawerTriggerProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ expanded }}
    accessibilityLabel={accessibilityLabel}
    accessibilityHint={accessibilityHint}
    onPress={onPress}
    className="flex-row items-center min-h-[48px] gap-2 px-[12px] py-2 active:opacity-70"
  >
    {children}
    <ActionIcon name={expanded ? 'arrow-up' : 'arrow-down'} size={22} />
  </Pressable>
)
