import { ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { AppearanceSettings } from '@/features/settings/appearance-settings'
import { LanguageSettings } from '@/features/settings/language-settings'

const Settings = () => {
  const { bottom } = useSafeAreaInsets()
  return (
    <ScrollView contentContainerClassName="gap-6 px-4 pt-4" contentContainerStyle={{ paddingBottom: bottom + 16 }}>
      <AppearanceSettings />
      <LanguageSettings />
    </ScrollView>
  )
}
export default Settings
