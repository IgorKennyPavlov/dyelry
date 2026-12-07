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
        style={ios ? undefined : { backgroundColor: colors.action.disabled, borderRadius: 2 }}
      >
        <Text style={{ color: colors.action.unavailable, textAlign: 'center', margin: 8, ...(ios ? { fontSize: 18 } : { fontWeight: '500' }) }}>
          {ios ? title : title.toUpperCase()}
        </Text>
      </Pressable>
    )
  }

  return <Button title={title} color={color} onPress={onPress} />
}
