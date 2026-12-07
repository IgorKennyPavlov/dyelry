import { Stack } from 'expo-router'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Text, View } from 'react-native'

import { useHydrated } from '@/global/hooks/use-hydrated'
import { i18nReady } from '@/global/i18n/i18n'
import { lightColors } from '@/global/styles/light-colors'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

import '@/global/global.css'

const AppLayout = () => {
  use(i18nReady)
  const { t } = useTranslation()
  const { hydrated, usersError, retry } = useHydrated()

  const activeUser = useUsersStore(getActiveUsername)

  if (usersError) {
    return (
      <View className="flex-1 justify-center items-center px-4">
        <Text>{t('alert.usersLoadFailed')}</Text>
        <Text>{usersError}</Text>
        <Button title={t('action.retry')} onPress={retry} />
      </View>
    )
  }

  if (!hydrated) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>{t('loading').toUpperCase()}...</Text>
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: lightColors.header.surface }, headerTintColor: lightColors.header.foreground }}>
      <Stack.Screen name="index" options={{ headerShown: !activeUser }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: activeUser ? 'default' : 'none' }} />
      <Stack.Screen name="settings" options={{ title: t('header.settings'), headerBackButtonDisplayMode: 'minimal' }} />
    </Stack>
  )
}

export default AppLayout
