import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Text, View } from 'react-native'

import { FlagRU } from './flags/ru'
import { FlagUS } from './flags/us'
import { SettingsOption } from './settings-option'

import { attemptAsync } from '@/global/attempt'
import { changeAppLanguage } from '@/global/i18n/i18n'

const languages = [
  { locale: 'en-US', name: 'English', Flag: FlagUS },
  { locale: 'ru-RU', name: 'Русский', Flag: FlagRU },
] as const

export const LanguageSettings = () => {
  const { t, i18n } = useTranslation()
  const [saving, setSaving] = useState(false)

  const selectLanguage = async (locale: (typeof languages)[number]['locale']) => {
    if (saving || locale === i18n.resolvedLanguage) return

    setSaving(true)
    // eslint-disable-next-line dyelry/prefer-attempt -- Clear saving even if showing the failure alert throws.
    try {
      const saved = await attemptAsync(() => changeAppLanguage(locale))
      if (!saved.ok) Alert.alert(t('alert.languageSaveFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <View accessibilityRole="radiogroup" className="gap-2">
      <Text accessibilityRole="header" className="mb-1 text-lg font-semibold text-content-primary">
        {t('label.language')}
      </Text>
      {languages.map(({ locale, name, Flag }) => (
        <SettingsOption key={locale} label={name} checked={locale === i18n.resolvedLanguage} disabled={saving} onPress={() => selectLanguage(locale)}>
          <Flag />
        </SettingsOption>
      ))}
    </View>
  )
}
