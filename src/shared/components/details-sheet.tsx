import { type ComponentRef, useRef, type PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ActionButton } from './action-button'

interface IDetailsSheetProps extends PropsWithChildren {
  title: string
  close: () => void
}
export const DetailsSheet = ({ title, close, children }: IDetailsSheetProps) => {
  const { t } = useTranslation()
  const heading = useRef<ComponentRef<typeof View>>(null)
  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={close}
      onShow={() => {
        if (heading.current) AccessibilityInfo.sendAccessibilityEvent(heading.current, 'focus')
      }}
    >
      <Pressable className="absolute inset-0 bg-black/60" accessible={false} importantForAccessibility="no" onPress={close} />
      <SafeAreaView pointerEvents="box-none" className="flex-1 items-center justify-end">
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={close}
          className="max-h-[95%] w-full max-w-[600px] bg-surface-menu rounded-t-3xl p-4 gap-3"
        >
          <View ref={heading} accessible accessibilityRole="header" accessibilityLabel={title}>
            <Text className="text-xl font-bold text-content-primary">{title}</Text>
          </View>
          <ScrollView bounces={false} className="shrink" contentContainerClassName="gap-3 pb-2">
            {children}
          </ScrollView>
          <ActionButton rounded tone="secondary" icon="close" title={t('action.close')} onPress={close} />
        </View>
      </SafeAreaView>
    </Modal>
  )
}
