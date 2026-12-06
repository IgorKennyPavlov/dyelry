import AsyncStorage from '@react-native-async-storage/async-storage'
import { getLocales } from 'expo-localization'
import i18n, { changeLanguage } from 'i18next'
import { initReactI18next } from 'react-i18next'

import translationEn from './en-US.json'
import translationRu from './ru-RU.json'

const resources = {
  'en-US': { translation: translationEn },
  'ru-RU': { translation: translationRu },
}

const languageKey = 'language'
const fallbackLanguage = 'en-US'

const getInitialLanguage = async () => {
  let language = fallbackLanguage

  try {
    const savedLanguage = await AsyncStorage.getItem(languageKey)
    if (savedLanguage) return savedLanguage

    const deviceLanguage = getLocales()[0]?.languageTag
    if (deviceLanguage && Object.hasOwn(resources, deviceLanguage)) language = deviceLanguage
    await AsyncStorage.setItem(languageKey, language)
  } catch (error) {
    console.warn('Could not load or save the startup language', error)
  }

  return language
}

const initI18n = async () => {
  const language = await getInitialLanguage()

  // eslint-disable-next-line import/no-named-as-default-member
  await i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: fallbackLanguage,
    interpolation: { escapeValue: true },
  })
}

export const i18nReady = initI18n()

export const changeAppLanguage = async (language: string) => {
  await AsyncStorage.setItem(languageKey, language)
  await changeLanguage(language)
}
