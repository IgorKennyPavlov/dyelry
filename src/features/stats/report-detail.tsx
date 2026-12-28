import { HeaderBackButton } from 'expo-router/react-navigation'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, ScrollView, Text, View } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { useKeyboardOverlap } from '@/global/hooks/use-keyboard-overlap'

interface IReportDetailProps {
  name: string
  close: () => void
  children: ReactNode
}

export const ReportDetail = ({ name, close, children }: IReportDetailProps) => {
  const { t } = useTranslation()
  const { colors } = useAppAppearance()
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  return (
    <View ref={viewport} collapsable={false} onLayout={updateInset} className="absolute inset-0 bg-surface-app">
      <View className="min-h-[48px] flex-row items-center gap-1 pr-3">
        <HeaderBackButton
          tintColor={colors.content.primary}
          accessibilityLabel={t('action.back')}
          displayMode="minimal"
          onPress={() => {
            Keyboard.dismiss()
            close()
          }}
        />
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
