import { useTranslation } from 'react-i18next'
import { Alert, Text, View } from 'react-native'

import { SettingsOption } from './settings-option'

import { appearancePreferences, type TAppearancePreference } from '@/global/appearance/appearance-preference'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { attemptAsync } from '@/global/attempt'

export const AppearanceSettings = () => {
  const { t } = useTranslation()
  const { preference, saving, changeAppearance } = useAppAppearance()

  const selectAppearance = async (selection: TAppearancePreference) => {
    const saved = await attemptAsync(() => changeAppearance(selection))
    if (!saved.ok) Alert.alert(t('alert.appearanceSaveFailed'))
  }

  return (
    <View accessibilityRole="radiogroup" className="gap-2">
      <Text accessibilityRole="header" className="mb-1 text-lg font-semibold text-content-primary">
        {t('label.appearance')}
      </Text>
      {appearancePreferences.map((selection) => (
        <SettingsOption
          key={selection}
          label={t(`appearance.${selection}`)}
          checked={selection === preference}
          disabled={saving}
          onPress={() => selectAppearance(selection)}
        />
      ))}
    </View>
  )
}
