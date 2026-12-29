import { SafeAreaProvider } from 'react-native-safe-area-context'

import { AppContent } from './app-content'

import { AppearanceProvider } from '@/global/appearance/appearance-provider'

export const App = () => (
  <SafeAreaProvider>
    <AppearanceProvider>
      <AppContent />
    </AppearanceProvider>
  </SafeAreaProvider>
)
