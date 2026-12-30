import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { savePrefill } from './prefill-preference'
import { SettingsOption } from './settings-option'

import { useAppSettings } from '@/store/app-settings'

export const PrefillSettings = () => {
  const { t } = useTranslation()
  const enabled = useAppSettings((state) => state.settings.prefillNewSets)
  return (
    <SettingsOption
      role="switch"
      label={t('setEntry.prefill')}
      checked={enabled}
      onPress={() => {
        if (!savePrefill(!enabled)) Alert.alert(t('setEntry.saveFailed'))
      }}
    />
  )
}
