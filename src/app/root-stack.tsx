import { createStaticNavigation } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useTranslation } from 'react-i18next'

import { ExerciseDataEditor } from './exercise-data-editor/exercise-data-editor'
import { ExportScreen } from './impex/export-screen'
import { ImportScreen } from './impex/import-screen'
import { EditProgram } from './library/programs/edit-program'
import { EditStep } from './library/programs/edit-step'
import { ProgramPicker } from './library/programs/program-picker'
import { ProgramPreview } from './library/programs/program-preview'
import { ProgramSteps } from './library/programs/program-steps'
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
    ProgramPicker: { if: useHasProfile, screen: ProgramPicker },
    ProgramSteps: { if: useHasProfile, screen: ProgramSteps },
    ProgramPreview: { if: useHasProfile, screen: ProgramPreview },
    EditProgram: { if: useHasProfile, screen: EditProgram },
    EditStep: { if: useHasProfile, screen: EditStep },
    ProgramMovement: { if: useHasProfile, screen: ExerciseDataEditor },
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
    ProgramPicker: t('program.from'),
    ProgramSteps: t('program.all'),
    ProgramPreview: t('program.preview'),
    EditProgram: t('program.edit'),
    EditStep: t('program.editStep'),
    ProgramMovement: t('header.exerciseData'),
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
