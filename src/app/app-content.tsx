import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusBar, Text, View } from 'react-native'

import { Navigation } from './root-stack'

import { ActionButton } from '@/components/action-button'
import { prefillReady } from '@/features/settings/prefill-preference'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { useHydrated } from '@/global/hooks/use-hydrated'
import { i18nReady } from '@/global/i18n/i18n'

import '@/global/global.css'

export const AppContent = () => {
  const { appearance, navigation } = useAppAppearance()
  use(i18nReady)
  use(prefillReady)
  const { t } = useTranslation()
  const { hydrated, usersError, retry } = useHydrated()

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

  return <Navigation theme={navigation} />
}
