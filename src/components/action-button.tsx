import { Button, Platform, Pressable, Text, type ButtonProps } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'

type TActionColor = 'primary' | 'destructive' | 'positive' | 'secondary' | 'stop'

interface IActionButtonProps extends Pick<ButtonProps, 'title' | 'onPress' | 'disabled'> {
  tone?: TActionColor
}

export const ActionButton = ({ title, onPress, tone = 'primary', disabled }: IActionButtonProps) => {
  const { appearance, colors } = useAppAppearance()
  const background = tone === 'stop' ? colors.timer.stop : colors.action[tone]
  const darkText = {
    primary: colors.tab.active,
    destructive: colors.effort.failed,
    positive: colors.effort.ok,
    secondary: colors.effort.hard,
    stop: colors.timer.elapsed,
  }
  const ios = Platform.OS === 'ios'
  const color = ios && appearance === 'dark' ? darkText[tone] : background

  if (disabled) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: true }}
        disabled
        className={ios ? undefined : 'rounded-[2px] bg-action-disabled'}
      >
        <Text className={`m-[8px] text-center text-action-unavailable ${ios ? 'text-[18px]' : 'font-medium'}`}>
          {ios ? title : title.toUpperCase()}
        </Text>
      </Pressable>
    )
  }

  return <Button title={title} color={color} onPress={onPress} />
}
