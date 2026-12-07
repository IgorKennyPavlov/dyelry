import { useState, type FC } from 'react'
import { useTranslation } from 'react-i18next'
import { View, TouchableOpacity } from 'react-native'

import { FlagRU } from './flags/ru'
import { FlagUS } from './flags/us'

import { changeAppLanguage } from '@/global/i18n/i18n'

interface ILangConfig {
  locale: string
  flag: FC
}

const supportedLangs: ILangConfig[] = [
  { locale: 'en-US', flag: FlagUS },
  { locale: 'ru-RU', flag: FlagRU },
]

export const LangSelector = (props: { className?: string }) => {
  const { i18n } = useTranslation()

  const [open, setOpen] = useState(false)
  const selectedLang = i18n.language

  const selectLanguage = async (lang: string) => {
    await changeAppLanguage(lang)
    setOpen(false)
  }

  return (
    <View className={`h-8 overflow-hidden ${open ? 'overflow-visible bg-surface-menu' : ''} ${props.className || ''}`}>
      {supportedLangs
        .sort((l) => (selectedLang !== l.locale ? 1 : -1))
        .map(({ locale, flag: Flag }) => (
          <TouchableOpacity
            key={locale}
            onPress={() => (open ? selectLanguage(locale) : setOpen(true))}
            className={selectedLang !== locale ? 'bg-surface-menu' : ''}
          >
            <Flag />
          </TouchableOpacity>
        ))}
    </View>
  )
}
