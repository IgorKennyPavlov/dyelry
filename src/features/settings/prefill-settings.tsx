import { useTranslation } from 'react-i18next'
import { Alert, Switch, Text, View } from 'react-native'

import { savePrefill, usePrefillPreference } from './prefill-preference'

export const PrefillSettings = () => {
  const { t } = useTranslation()
  const { enabled, saving } = usePrefillPreference()
  const label = t('setEntry.prefill')
  return (
    <View className="flex-row items-center gap-3">
      <Text className="flex-1 text-lg font-semibold text-content-primary">{label}</Text>
      <Switch
        accessibilityLabel={label}
        disabled={saving}
        value={enabled}
        onValueChange={async (value) => {
          if (!(await savePrefill(value))) Alert.alert(t('setEntry.saveFailed'))
        }}
      />
    </View>
  )
}
