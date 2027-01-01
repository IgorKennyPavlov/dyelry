import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, StatusBar, Text, View } from 'react-native'

import { Navigation } from './root-stack'
import { WorkoutCues } from './workouts/workout-cues'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { ActionButton } from '@/shared/components/action-button'
import { RecoveryDialog } from '@/shared/components/recovery-dialog'
import { useHydrated } from '@/shared/hooks/use-hydrated'
import { i18nReady } from '@/shared/i18n/i18n'
import { useAppSettings } from '@/store/app-settings'

import '@/shared/styles/global.css'

export const AppContent = () => {
  const { appearance, navigation } = useAppAppearance()
  use(i18nReady)
  const { t } = useTranslation()
  const { hydrated, usersError, retry, issues, dismiss } = useHydrated()
  const cuesEnabled = useAppSettings((s) => s.settings.audibleCues)

  if (usersError) {
    return (
      <View className="flex-1 justify-center px-4 gap-4">
        <StatusBar barStyle={appearance === 'dark' ? 'light-content' : 'dark-content'} />
        <Text className="text-content-primary">{t('alert.usersLoadFailed')}</Text>
        <Text className="text-content-primary">{usersError}</Text>
        <ActionButton icon="retry" title={t('action.retry')} onPress={retry} />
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
    <>
      <Navigation theme={navigation} />
      {Platform.OS === 'android' && cuesEnabled && <WorkoutCues />}
      {issues.length > 0 && <RecoveryDialog issues={issues} onCancel={dismiss} onRetry={retry} />}
    </>
  )
}
