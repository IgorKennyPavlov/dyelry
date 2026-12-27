import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import type { trendWindow } from './trend'

interface IFrameProps {
  index: number
  count: number
  select: (index: number) => void
  window: ReturnType<typeof trendWindow>
  date: (index: number) => string
  children: ReactNode
}

export const TrendFrame = ({ index, count, select, window, date, children }: IFrameProps) => {
  const { t } = useTranslation()
  const width = useRef(320)
  return (
    <View className="gap-1">
      <View
        accessible={false}
        importantForAccessibility="no"
        accessibilityElementsHidden
        pointerEvents="box-only"
        onStartShouldSetResponder={() => true}
        onResponderRelease={(event) => select(window.nearest((event.nativeEvent.locationX - 10) / Math.max(1, width.current - 20)))}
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
      <View className="flex-row items-center gap-1">
        {[-1, 1].map((step) => {
          const disabled = index + step < 0 || index + step >= count
          return (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={t(step < 0 ? 'trend.previous' : 'trend.next')}
              disabled={disabled}
              accessibilityState={{ disabled }}
              className="min-w-[48px] min-h-[48px] rounded-xl justify-center bg-surface-menu disabled:opacity-40"
              onPress={() => select(index + step)}
            >
              <Text className="text-center text-xl text-content-primary">{step < 0 ? '‹' : '›'}</Text>
            </Pressable>
          )
        })}
        <Text accessibilityLiveRegion="polite" className="flex-1 text-center font-semibold text-content-primary">
          {index + 1} / {count}
          {'\n'}
          {date(index)}
        </Text>
      </View>
    </View>
  )
}
