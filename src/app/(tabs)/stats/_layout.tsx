import { Stack } from 'expo-router'

import { useAppAppearance } from '@/global/appearance/appearance-provider'

const ProgressLayout = () => {
  const { colors } = useAppAppearance()
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.header.surface },
        headerTintColor: colors.header.foreground,
        contentStyle: { backgroundColor: colors.surface.app },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  )
}
export default ProgressLayout
