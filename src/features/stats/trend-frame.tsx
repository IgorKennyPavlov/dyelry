import Ionicons from '@expo/vector-icons/Ionicons'
import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import type { trendWindow } from './trend'

interface IFrameProps {
  interval?: boolean
  index: number
  count: number
  select: (index: number) => void
  window: ReturnType<typeof trendWindow>
  date: (index: number) => string
  timestamp: string
  children: ReactNode
}

export const TrendFrame = ({ interval, index, count, select, window, date, timestamp, children }: IFrameProps) => {
  const { t } = useTranslation()
  const width = useRef(320)
  const arrow = (step: -1 | 1) => {
    const disabled = index + step < 0 || index + step >= count
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={interval ? t(step < 0 ? 'trend.previousInterval' : 'trend.nextInterval') : t(step < 0 ? 'trend.previous' : 'trend.next')}
        disabled={disabled}
        accessibilityState={{ disabled }}
        className={`w-[48px] min-h-[48px] items-center justify-center rounded-[14px] bg-surface-menu active:opacity-70 ${disabled ? 'opacity-40' : ''}`}
        onPress={() => select(index + step)}
      >
        <Ionicons name={step < 0 ? 'chevron-back' : 'chevron-forward'} size={24} className="!text-icon-affordance" />
      </Pressable>
    )
  }
  return (
    <View className="gap-1">
      <View
        accessible={false}
        importantForAccessibility="no"
        accessibilityElementsHidden
        pointerEvents="box-only"
        onStartShouldSetResponder={() => true}
        onResponderRelease={(event) => select(window.hit(event.nativeEvent.locationX, width.current))}
        onLayout={(event) => {
          width.current = event.nativeEvent.layout.width
        }}
      >
        {children}
      </View>
      <View className="flex-row justify-between">
        <Text className="shrink text-content-primary">{date(window.start)}</Text>
        {window.size > 1 && <Text className="shrink text-right text-content-primary">{date(window.start + window.size - 1)}</Text>}
      </View>
      <View className="flex-row gap-1">
        {arrow(-1)}
        <Text accessibilityLiveRegion="polite" className="flex-1 self-center text-center font-semibold text-content-primary">
          {index + 1} / {count}
          {'\n'}
          {timestamp}
        </Text>
        {arrow(1)}
      </View>
    </View>
  )
}
