import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, ScrollView, Text } from 'react-native'

import { FlagRU } from './flags/ru'
import { FlagUS } from './flags/us'

import { changeAppLanguage } from '@/global/i18n/i18n'
import { lightColors } from '@/global/styles/light-colors'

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
    try {
      await changeAppLanguage(locale)
    } catch {
      Alert.alert(t('alert.languageSaveFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView contentContainerClassName="gap-2 p-4">
      <Text accessibilityRole="header" className="mb-1 text-lg font-semibold">
        {t('label.language')}
      </Text>
      {languages.map(({ locale, name, Flag }) => {
        const checked = locale === i18n.resolvedLanguage
        return (
          <Pressable
            key={locale}
            accessibilityRole="radio"
            accessibilityLabel={name}
            accessibilityState={{ checked, disabled: saving }}
            disabled={saving}
            className="min-h-12 flex-row items-center gap-3 rounded-lg border border-outline-separator bg-surface-autocomplete px-3"
            onPress={() => selectLanguage(locale)}
          >
            <Flag />
            <Text className="flex-1 text-base">{name}</Text>
            {checked && <Ionicons name="checkmark-circle" color={lightColors.field.checked} size={22} />}
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
