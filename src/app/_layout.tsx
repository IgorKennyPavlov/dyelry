import { Stack } from 'expo-router'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusBar, Text, View } from 'react-native'

import { ActionButton } from '@/components/action-button'
import { prefillReady } from '@/features/settings/prefill-preference'
import { AppearanceProvider, useAppAppearance } from '@/global/appearance/appearance-provider'
import { useHydrated } from '@/global/hooks/use-hydrated'
import { i18nReady } from '@/global/i18n/i18n'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

import '@/global/global.css'

const AppStack = () => {
  const { appearance, colors } = useAppAppearance()
  use(i18nReady)
  use(prefillReady)
  const { t } = useTranslation()
  const { hydrated, usersError, retry } = useHydrated()

  const activeUser = useUsersStore(getActiveUsername)

  if (usersError) {
    return (
      <View className="flex-1 justify-center px-4 gap-4">
        <StatusBar barStyle={appearance === 'dark' ? 'light-content' : 'dark-content'} />
        <Text className="text-content-primary">{t('alert.usersLoadFailed')}</Text>
        <Text className="text-content-primary">{usersError}</Text>
        <ActionButton title={t('action.retry')} onPress={retry} />
      </View>
    )
  }

  if (!hydrated) {
    return (
      <View className="flex-1 justify-center items-center">
        <StatusBar barStyle={appearance === 'dark' ? 'light-content' : 'dark-content'} />
        <Text className="text-content-primary">{t('loading').toUpperCase()}...</Text>
      </View>
    )
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.header.surface },
        headerTintColor: colors.header.foreground,
        contentStyle: { backgroundColor: colors.surface.app },
        statusBarStyle: appearance === 'dark' ? 'light' : 'dark',
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: !activeUser }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: activeUser ? 'default' : 'none' }} />
      <Stack.Protected guard={!!activeUser}>
        <Stack.Screen name="impex" options={{ title: t('header.impex'), headerBackButtonDisplayMode: 'minimal' }} />
      </Stack.Protected>
      <Stack.Screen name="settings" options={{ title: t('header.settings'), headerBackButtonDisplayMode: 'minimal' }} />
    </Stack>
  )
}

const AppLayout = () => (
  <AppearanceProvider>
    <AppStack />
  </AppearanceProvider>
)

export default AppLayout
