import type { ComponentProps } from 'react'
import { Pressable, Text, type ButtonProps } from 'react-native'

import { ActionIcon } from './action-icon'

const tones = {
  primary: ['bg-action-positive', 'text-action-inverse', '!text-action-inverse'],
  secondary: ['bg-action-secondary', 'text-content-primary', '!text-content-primary'],
  danger: ['bg-action-secondary', 'text-action-danger', '!text-action-danger'],
  destructive: ['bg-action-destructive', 'text-action-inverse', '!text-action-inverse'],
  disabled: ['bg-action-disabled', 'text-action-unavailable', '!text-action-unavailable'],
}

interface IActionButtonProps extends Pick<ButtonProps, 'title' | 'onPress' | 'disabled'> {
  accessibilityLabel?: string
  rounded?: boolean
  fillRow?: boolean
  icon?: ComponentProps<typeof ActionIcon>['name']
  tone?: Exclude<keyof typeof tones, 'disabled'>
}

export const ActionButton = ({ title, accessibilityLabel, onPress, tone = 'primary', rounded, fillRow, disabled, icon }: IActionButtonProps) => {
  const [background, foreground, iconColor] = tones[disabled ? 'disabled' : tone]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`${fillRow ? 'flex-1' : ''} ${rounded ? 'rounded-[14px]' : ''} min-h-[62px] flex-row items-center justify-center gap-2 px-3 py-3 active:opacity-75 ${background}`}
    >
      {icon && <ActionIcon name={icon} size={21} className={iconColor} />}
      <Text className={`shrink text-center text-lg font-bold ${foreground}`}>{title}</Text>
    </Pressable>
  )
}
