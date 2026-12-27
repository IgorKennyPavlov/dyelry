import { Pressable, Text, type ButtonProps } from 'react-native'

type TActionColor = 'primary' | 'destructive' | 'positive' | 'secondary' | 'stop'

interface IActionButtonProps extends Pick<ButtonProps, 'title' | 'onPress' | 'disabled'> {
  rounded?: boolean
  fillRow?: boolean
  tone?: TActionColor
}

const tones = {
  primary: 'bg-action-primary',
  destructive: 'bg-action-destructive',
  positive: 'bg-action-positive',
  secondary: 'bg-action-secondary',
  stop: 'bg-timer-stop',
}

export const ActionButton = ({ title, onPress, tone = 'primary', rounded, fillRow, disabled }: IActionButtonProps) => {
  const background = disabled ? 'bg-action-disabled' : tones[tone]
  const foreground = disabled
    ? 'text-action-unavailable'
    : tone === 'primary'
      ? 'text-action-ink'
      : tone === 'secondary'
        ? 'text-content-primary'
        : 'text-action-inverse'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`${fillRow ? 'grow' : ''} ${rounded ? 'rounded-[14px]' : ''} min-h-[62px] items-center justify-center px-3 py-3 active:opacity-75 ${background}`}
    >
      <Text className={`text-center text-lg font-bold ${foreground}`}>{title}</Text>
    </Pressable>
  )
}
