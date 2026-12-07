import AsyncStorage from '@react-native-async-storage/async-storage'
import { Appearance } from 'react-native'

const appearanceKey = 'appearance'

export const appearancePreferences = ['light', 'dark', 'system'] as const

export type TAppearancePreference = (typeof appearancePreferences)[number]

export const applyNativeAppearance = (preference: TAppearancePreference) => {
  Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
}

const loadAppearance = async (): Promise<TAppearancePreference> => {
  try {
    const saved = await AsyncStorage.getItem(appearanceKey)
    return appearancePreferences.find((preference) => preference === saved) ?? 'system'
  } catch (error) {
    console.warn('Could not load the appearance preference', error)
    return 'system'
  }
}

export const appearanceReady = loadAppearance().then((preference) => {
  if (preference !== 'system') applyNativeAppearance(preference)
  return preference
})

export const saveAppearance = (preference: TAppearancePreference) => AsyncStorage.setItem(appearanceKey, preference)
