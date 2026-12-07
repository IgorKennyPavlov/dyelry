import { ScrollView } from 'react-native'

import { AppearanceSettings } from '@/features/settings/appearance-settings'
import { LanguageSettings } from '@/features/settings/language-settings'

const Settings = () => (
  <ScrollView contentContainerClassName="gap-6 p-4">
    <AppearanceSettings />
    <LanguageSettings />
  </ScrollView>
)

export default Settings
