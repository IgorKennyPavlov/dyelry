import Ionicons from '@expo/vector-icons/Ionicons'
import { useFocusEffect } from '@react-navigation/native'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { formatProfileName } from './profile-name'

import { useRootNavigation } from '@/app/use-root-navigation'
import { attemptAsync } from '@/shared/attempt'
import { pickBackup } from '@/store/file-system'
import { getActiveProfileId, getActiveUsername, useUsersStore } from '@/store/users-store'

export const ProfileMenu = () => {
  const { t } = useTranslation()
  const navigation = useRootNavigation()
  const insets = useSafeAreaInsets()
  const [buttonBottom, setButtonBottom] = useState(0)
  const username = useUsersStore(getActiveUsername)
  const signOut = useUsersStore((state) => state.signOut)
  const id = useUsersStore(getActiveProfileId)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useFocusEffect(useCallback(() => close, [close]))

  if (!username || !id) return null
  const startImport = async () => {
    close()
    const result = await attemptAsync(() => pickBackup(id))
    if (getActiveProfileId(useUsersStore.getState()) !== id) return
    if (!result.ok) return Alert.alert(t('backup.badFile'), t('backup.fileHelp'))
    if (result.value) navigation.navigate('Import', { preview: result.value })
  }

  const { initials } = formatProfileName(username)

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={username}
        accessibilityHint={t('action.openProfileMenu')}
        accessibilityState={{ expanded: open }}
        className="mr-2 min-h-[48px] min-w-[48px] items-center justify-center"
        onLayout={({ nativeEvent: { layout } }) => setButtonBottom(layout.y + layout.height)}
        onPress={() => setOpen(true)}
      >
        <View className="h-10 w-10 items-center justify-center rounded-full bg-header-foreground">
          <Text className="text-xs font-bold text-header-surface" numberOfLines={1} adjustsFontSizeToFit>
            {initials}
          </Text>
        </View>
      </Pressable>

      <Modal transparent statusBarTranslucent visible={open} onRequestClose={close}>
        <Pressable className="absolute inset-0" accessible={false} importantForAccessibility="no" onPress={close} />
        <View
          pointerEvents="box-none"
          className="flex-1 items-end"
          style={{
            paddingBottom: insets.bottom + 8,
            paddingTop: insets.top + buttonBottom,
            paddingLeft: insets.left + 12,
            paddingRight: insets.right + 12,
          }}
        >
          <ScrollView accessibilityViewIsModal onAccessibilityEscape={close} className="grow-0 w-64 max-w-full rounded-lg bg-surface-menu shadow-lg">
            <Text className="px-3 py-2 text-base font-bold text-content-primary">{username}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('header.settings')}
              className="min-h-[48px] flex-row items-center gap-3 px-3"
              onPress={() => {
                close()
                navigation.navigate('Settings')
              }}
            >
              <Ionicons name="settings-outline" size={20} className="!text-icon-affordance" />
              <Text className="text-content-primary shrink text-base">{t('header.settings')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('backup.export')}
              className="min-h-[48px] flex-row items-center gap-3 px-3"
              onPress={() => {
                close()
                navigation.navigate('Export')
              }}
            >
              <Ionicons name="share-outline" size={20} className="!text-icon-affordance" />
              <Text className="text-content-primary shrink text-base">{t('backup.export')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('backup.import')}
              className="min-h-[48px] flex-row items-center gap-3 px-3"
              onPress={startImport}
            >
              <Ionicons name="download-outline" size={20} className="!text-icon-affordance" />
              <Text className="text-content-primary shrink text-base">{t('backup.import')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('action.signOut')}
              className="min-h-[48px] flex-row items-center gap-3 border-t border-outline-separator px-3"
              onPress={() => {
                close()
                signOut()
              }}
            >
              <Ionicons name="exit-outline" size={20} className="!text-icon-affordance" />
              <Text className="text-content-primary shrink text-base">{t('action.signOut')}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </>
  )
}
