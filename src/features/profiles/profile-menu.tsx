import Ionicons from '@expo/vector-icons/Ionicons'
import { useFocusEffect, useRouter } from 'expo-router'
import { getDefaultHeaderHeight } from 'expo-router/react-navigation'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { formatProfileName } from './profile-name'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

export const ProfileMenu = () => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const router = useRouter()
  const dimensions = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const username = useUsersStore(getActiveUsername)
  const signOut = useUsersStore((state) => state.signOut)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useFocusEffect(useCallback(() => close, [close]))

  if (!username) return null

  const { initials, label } = formatProfileName(username)
  const headerHeight = getDefaultHeaderHeight(dimensions, false, insets.top)

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={username}
        accessibilityHint={t('action.openProfileMenu')}
        accessibilityState={{ expanded: open }}
        className="mx-[12px] min-h-11 flex-row items-center gap-2"
        style={{ maxWidth: Math.min(dimensions.width * 0.46, 216) }}
        onPress={() => setOpen(true)}
      >
        <View className="h-8 w-8 items-center justify-center rounded-full bg-header-foreground">
          <Text className="text-xs font-bold text-header-surface" numberOfLines={1} adjustsFontSizeToFit>
            {initials}
          </Text>
        </View>
        <Text className="shrink text-sm font-medium text-header-foreground" numberOfLines={1}>
          {label}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.header.foreground} />
      </Pressable>

      <Modal transparent statusBarTranslucent visible={open} onRequestClose={close}>
        <Pressable className="absolute inset-0" accessible={false} importantForAccessibility="no" onPress={close} />
        <View
          pointerEvents="box-none"
          className="flex-1 items-end"
          style={{ paddingTop: headerHeight + 4, paddingLeft: insets.left + 12, paddingRight: insets.right + 12 }}
        >
          <View accessibilityViewIsModal onAccessibilityEscape={close} className="w-44 max-w-full rounded-lg bg-surface-menu shadow-lg">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('header.settings')}
              className="min-h-12 flex-row items-center gap-3 px-3"
              onPress={() => {
                close()
                router.push('/settings')
              }}
            >
              <Ionicons name="settings-outline" size={20} color={colors.icon.affordance} />
              <Text className="text-content-primary shrink text-base">{t('header.settings')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('action.signOut')}
              className="min-h-12 flex-row items-center gap-3 border-t border-outline-separator px-3"
              onPress={() => {
                close()
                signOut()
              }}
            >
              <Ionicons name="exit-outline" size={20} color={colors.icon.affordance} />
              <Text className="text-content-primary shrink text-base">{t('action.signOut')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  )
}
