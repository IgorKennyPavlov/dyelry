import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { savePrefill, usePrefillPreference } from './prefill-preference'
import { SettingsOption } from './settings-option'

export const PrefillSettings = () => {
  const { t } = useTranslation()
  const { enabled, saving } = usePrefillPreference()
  return (
    <SettingsOption
      role="switch"
      label={t('setEntry.prefill')}
      checked={enabled}
      disabled={saving}
      onPress={async () => {
        if (!(await savePrefill(!enabled))) Alert.alert(t('setEntry.saveFailed'))
      }}
    />
  )
}
