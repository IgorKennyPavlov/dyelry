import { Appearance } from 'react-native'

import { useAppSettings, type TAppearancePreference } from '@/store/app-settings'

const applyNativeAppearance = (preference: TAppearancePreference) => {
  Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
}
const initial = useAppSettings.getState().settings.appearance
if (initial !== 'system') applyNativeAppearance(initial)
useAppSettings.subscribe(({ settings }, previous) => {
  if (settings.appearance !== previous.settings.appearance) applyNativeAppearance(settings.appearance)
})
