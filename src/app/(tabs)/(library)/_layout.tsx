import { Tabs } from 'expo-router'

export const unstable_settings = { anchor: 'template' }

const LibraryLayout = () => (
  <Tabs backBehavior="none" screenOptions={{ headerShown: false }} tabBar={() => null}>
    <Tabs.Screen name="template" />
    <Tabs.Screen name="exercise-data" />
  </Tabs>
)

export default LibraryLayout
