import { createStaticNavigation } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useTranslation } from 'react-i18next'

import { ExportScreen } from './impex/export-screen'
import { ImportScreen } from './impex/import-screen'
import { ProfilePickerScreen } from './profiles/profile-picker-screen'
import { ManageDataScreen } from './settings/manage-data-screen'
import { SettingsScreen } from './settings/settings-screen'
import { TrainingTabs } from './training-tabs'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { getActiveUsername, useUsersStore } from '@/store/users-store'

const useHasProfile = () => !!useUsersStore(getActiveUsername)
const useNeedsProfile = () => !useHasProfile()

export const RootStack = createNativeStackNavigator({
  screens: {
    Profiles: { if: useNeedsProfile, screen: ProfilePickerScreen },
    Training: { if: useHasProfile, screen: TrainingTabs, options: { headerShown: false } },
    Settings: SettingsScreen,
    Export: { if: useHasProfile, screen: ExportScreen },
    Import: { if: useHasProfile, screen: ImportScreen },
    ManageData: { if: useHasProfile, screen: ManageDataScreen },
  },
}).with(function RootOptions({ Navigator }) {
  const { appearance, colors } = useAppAppearance()
  const { t } = useTranslation()
  const titles = {
    Settings: t('header.settings'),
    Profiles: t('header.userSelect'),
    Training: '',
    Import: t('backup.import'),
    Export: t('backup.export'),
    ManageData: t('backup.manage'),
  }
  return (
    <Navigator
      screenOptions={({ route }) => ({
        title: titles[route.name],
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
