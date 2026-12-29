import AsyncStorage from '@react-native-async-storage/async-storage'
import { Appearance } from 'react-native'

import { attemptAsync } from '@/shared/attempt'

const appearanceKey = 'appearance'

export const appearancePreferences = ['light', 'dark', 'system'] as const

export type TAppearancePreference = (typeof appearancePreferences)[number]

export const applyNativeAppearance = (preference: TAppearancePreference) => {
  Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
}

const loadAppearance = async (): Promise<TAppearancePreference> => {
  const saved = await attemptAsync(() => AsyncStorage.getItem(appearanceKey))
  if (!saved.ok) {
    console.warn('Could not load the appearance preference', saved.error)
    return 'system'
  }
  return appearancePreferences.find((preference) => preference === saved.value) ?? 'system'
}

export const appearanceReady = loadAppearance().then((preference) => {
  if (preference !== 'system') applyNativeAppearance(preference)
  return preference
})

export const saveAppearance = (preference: TAppearancePreference) => AsyncStorage.setItem(appearanceKey, preference)
