import { useTranslation } from 'react-i18next'
import { NativeModules, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { AppearanceSettings } from './appearance-settings'
import { LanguageSettings } from './language-settings'
import { PrefillSettings } from './prefill-settings'
import { SettingsOption } from './settings-option'

import { useRootNavigation } from '@/app/use-root-navigation'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { useAppSettings, updateSettings } from '@/store/app-settings'
import { useUsersStore, getActiveProfileId } from '@/store/users-store'

export const SettingsScreen = () => {
  const { t } = useTranslation()
  const sounds = useAppSettings((s) => s.settings.audibleCues === true)
  const confirm = useAppSettings((s) => s.settings.confirmStop !== false)
  const id = useUsersStore(getActiveProfileId)
  const navigation = useRootNavigation()
  const { bottom } = useSafeAreaInsets()
  return (
    <ScrollView contentContainerClassName="gap-6 px-4 pt-4" contentContainerStyle={{ paddingBottom: bottom + 16 }}>
      <AppearanceSettings />
      <LanguageSettings />
      <PrefillSettings />
      <SettingsOption
        role="switch"
        label={t('sequence.stop')}
        checked={confirm}
        onPress={() => {
          if (!attempt(() => updateSettings({ confirmStop: !confirm })).ok) alert(t('setEntry.saveFailed'))
        }}
      />
      {!!NativeModules.WorkoutCues && (
        <SettingsOption
          role="switch"
          label={t('program.sound')}
          checked={sounds}
          onPress={() => {
            if (!attempt(() => updateSettings({ audibleCues: !sounds })).ok) alert(t('setEntry.saveFailed'))
          }}
        />
      )}
      {id && (
        <ActionButton
          rounded
          tone="secondary"
          title={t('backup.manage')}
          icon="folder-open-outline"
          onPress={() => navigation.navigate('ManageData')}
        />
      )}
    </ScrollView>
  )
}
