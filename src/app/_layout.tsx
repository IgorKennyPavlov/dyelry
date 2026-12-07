import { Stack } from 'expo-router'
import { use, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Text, View } from 'react-native'

import { UserSelector } from '@/features/profiles/user-selector'
import { useHydrated } from '@/global/hooks/use-hydrated'
import { i18nReady } from '@/global/i18n/i18n'
import { USERS } from '@/store/keys'
import { useUsersStore } from '@/store/persistent-store/users-store'

import '@/global/global.css'

const AppLayout = () => {
  use(i18nReady)
  const { t } = useTranslation()
  const { hydrated, usersError, retry } = useHydrated()

  const { [USERS]: users } = useUsersStore()

  const activeUser = useMemo(() => Object.keys(users).find((key) => users[key]), [users])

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

  if (!activeUser) {
    return <UserSelector />
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  )
}

export default AppLayout
