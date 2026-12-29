import { createStaticNavigation } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useTranslation } from 'react-i18next'

import { SettingsScreen } from './settings/settings-screen'
import { TrainingTabs } from './training-tabs'

import { Impex } from '@/features/impex/impex'
import { UserSelector } from '@/features/profiles/user-selector'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

const useHasProfile = () => !!useUsersStore(getActiveUsername)
const useNeedsProfile = () => !useHasProfile()

export const RootStack = createNativeStackNavigator({
  screens: {
    Profiles: { if: useNeedsProfile, screen: UserSelector },
    Training: { if: useHasProfile, screen: TrainingTabs, options: { headerShown: false } },
    Settings: SettingsScreen,
    ImportExport: { if: useHasProfile, screen: Impex },
  },
}).with(function RootOptions({ Navigator }) {
  const { appearance, colors } = useAppAppearance()
  const { t } = useTranslation()
  return (
    <Navigator
      screenOptions={({ route }) => ({
        title: route.name === 'Settings' ? t('header.settings') : route.name === 'ImportExport' ? t('header.impex') : t('header.userSelect'),
        headerBackButtonDisplayMode: 'minimal',
        headerStyle: { backgroundColor: colors.header.surface },
        headerTintColor: colors.header.foreground,
        contentStyle: { backgroundColor: colors.surface.app },
        statusBarStyle: appearance === 'dark' ? 'light' : 'dark',
      })}
    />
  )
})

export const Navigation = createStaticNavigation(RootStack)
