import { type ComponentProps, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ActionButton } from './action-button'

interface IDestructiveDialogProps {
  title: string
  message: string
  action: string
  icon: ComponentProps<typeof ActionButton>['icon']
  onCancel: () => void
  onConfirm: () => void
}

export const DestructiveDialog = ({ title, message, action, icon, onCancel, onConfirm }: IDestructiveDialogProps) => {
  const { t } = useTranslation()
  const answered = useRef(false)
  const answer = (callback: () => void) => {
    if (answered.current) return
    answered.current = true
    callback()
  }
  const cancel = () => answer(onCancel)

  return (
    <Modal transparent onRequestClose={cancel}>
      <Pressable className="absolute inset-0 bg-black/60" accessible={false} importantForAccessibility="no" onPress={cancel} />
      <SafeAreaView pointerEvents="box-none" className="flex-1 items-center justify-center p-5">
        <View accessibilityViewIsModal onAccessibilityEscape={cancel} className="w-full max-w-[420px] max-h-full rounded-2xl bg-surface-menu">
          <ScrollView bounces={false} contentContainerClassName="p-5 gap-3">
            <Text accessibilityRole="header" className="text-xl font-bold text-content-primary">
              {title}
            </Text>
            <Text className="text-lg text-content-primary">{message}</Text>
            <ActionButton rounded icon="close" title={t('action.cancel')} tone="secondary" onPress={cancel} />
            <ActionButton rounded icon={icon} title={action} tone="destructive" onPress={() => answer(onConfirm)} />
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  )
}
