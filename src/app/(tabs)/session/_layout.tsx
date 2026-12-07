import { Stack } from 'expo-router'

import { nestedStackScreenOptions } from '@/components/nested-stack-header'

export const unstable_settings = { anchor: 'index' }

const SessionListLayout = () => {
  return (
    <Stack screenOptions={nestedStackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[sessionID]" options={{ headerShown: false }} />
    </Stack>
  )
}

export default SessionListLayout
