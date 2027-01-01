import { type ComponentRef, useRef, type PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ActionIcon } from './action-icon'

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
          className="max-h-[95%] w-full max-w-[600px] bg-surface-menu rounded-t-3xl px-4 pb-4 pt-1 gap-1"
        >
          <View className="-mr-2 flex-row items-start gap-2">
            <View ref={heading} accessible accessibilityRole="header" accessibilityLabel={title} className="flex-1 min-h-[48px] justify-center py-2">
              <Text numberOfLines={3} className="text-xl font-bold text-content-primary">
                {title}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('action.close')}
              onPress={close}
              className="h-[48px] w-[48px] items-center justify-center rounded-full active:bg-action-secondary"
            >
              <ActionIcon name="close" className="!text-content-primary" />
            </Pressable>
          </View>

          <ScrollView bounces={false} className="shrink" contentContainerClassName="gap-3 pb-2">
            {children}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  )
}
