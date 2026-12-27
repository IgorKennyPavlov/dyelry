import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Pressable, ScrollView, Text, View } from 'react-native'

import { useKeyboardOverlap } from '@/global/hooks/use-keyboard-overlap'

interface IReportDetailProps {
  name: string
  close: () => void
  children: ReactNode
}

export const ReportDetail = ({ name, close, children }: IReportDetailProps) => {
  const { t } = useTranslation()
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  return (
    <View ref={viewport} collapsable={false} onLayout={updateInset} className="absolute inset-0 bg-surface-app">
      <View className="flex-row items-center gap-2 px-3">
        <Pressable
          accessibilityRole="button"
          className="min-h-[48px] justify-center px-2"
          onPress={() => {
            Keyboard.dismiss()
            close()
          }}
        >
          <Text className="font-semibold text-content-primary">{t('action.back')}</Text>
        </Pressable>
        <Text accessibilityRole="header" numberOfLines={2} className="flex-1 text-lg font-bold text-content-primary">
          {name}
        </Text>
      </View>
      <ScrollView
        style={{ marginBottom: overlap }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerClassName="gap-2 p-3"
      >
        {children}
      </ScrollView>
    </View>
  )
}
