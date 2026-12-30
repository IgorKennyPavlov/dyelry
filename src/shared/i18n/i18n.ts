import i18n, { changeLanguage } from 'i18next'
import { initReactI18next } from 'react-i18next'

import translationEn from './en-US.json'
import translationRu from './ru-RU.json'

import { useAppSettings, updateSettings, settingsSchema } from '@/store/app-settings'

const resources = {
  'en-US': { translation: translationEn },
  'ru-RU': { translation: translationRu },
}

const fallbackLanguage = 'en-US'
const initI18n = async () => {
  const language = useAppSettings.getState().settings.language
  // eslint-disable-next-line import/no-named-as-default-member
  await i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: fallbackLanguage,
    interpolation: { escapeValue: true },
  })
}

export const i18nReady = initI18n()

useAppSettings.subscribe(({ settings }, previous) => {
  if (previous.settings.language !== settings.language) changeLanguage(settings.language)
})
export const changeAppLanguage = async (language: string) => updateSettings({ language: settingsSchema.shape.language.parse(language) })
