import { useTranslation } from 'react-i18next'
import { View, Text } from 'react-native'

import { SettingsOption } from './settings-option'

import { attempt } from '@/shared/attempt'
import { useAppSettings, updateSettings, type TSettings } from '@/store/app-settings'

export const GameSettings = () => {
  const { t } = useTranslation()
  const { gamification = false, refresh = 'manual' } = useAppSettings((s) => s.settings)
  const save = (update: Partial<TSettings>) => {
    if (!attempt(() => updateSettings(update)).ok) alert(t('setEntry.saveFailed'))
  }

  return (
    <View className="gap-2">
      <SettingsOption role="switch" label={t('game.enable')} checked={gamification} onPress={() => save({ gamification: !gamification })} />
      {gamification && (
        <>
          <Text className="text-base font-semibold text-content-primary">{t('game.schedule')}</Text>
          <Text className="text-content-primary">{t('game.scheduleHelp')}</Text>
          {(['manual', 'daily', 'weekly', 'monthly'] as const).map((value) => (
            <SettingsOption key={value} label={t('game.' + value)} checked={value === refresh} onPress={() => save({ refresh: value })} />
          ))}
        </>
      )}
    </View>
  )
}
