import Ionicons from '@expo/vector-icons/Ionicons'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { Tabs, useSegments } from 'expo-router'
import { useTranslation } from 'react-i18next'

import { HeaderMenu } from '@/components/header-menu'
import { lightColors } from '@/global/styles/light-colors'

export const unstable_settings = { anchor: 'session' }

const tabIconColor = (focused: boolean) => (focused ? lightColors.tab.active : lightColors.tab.inactive)

const AppTabs = () => {
  const { t } = useTranslation()
  const segments = useSegments()
  const isSessionTimer = segments.join('/') === '(tabs)/session/[sessionID]/exercise/[exerciseID]/set/timer'

  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerStyle: { backgroundColor: lightColors.header.surface },
        headerTintColor: lightColors.header.foreground,
        tabBarHideOnKeyboard: true,
        tabBarStyle: { display: isSessionTimer ? 'none' : 'flex' },
        headerRight: () => <HeaderMenu />,
        headerRightContainerStyle: { paddingHorizontal: 12 },
      }}
    >
      <Tabs.Screen
        name="session"
        options={{
          title: t('header.sessionList'),
          tabBarIcon: ({ focused }) => <Ionicons name="list-outline" size={32} color={tabIconColor(focused)} />,
        }}
      />

      <Tabs.Screen
        name="template"
        options={{
          title: t('header.templates'),
          tabBarIcon: ({ focused }) => <MaterialIcons name="schema" size={32} color={tabIconColor(focused)} />,
        }}
      />

      <Tabs.Screen
        name="exercise-data"
        options={{
          title: t('header.exerciseData'),
          tabBarIcon: ({ focused }) => <MaterialIcons name="construction" size={32} color={tabIconColor(focused)} />,
        }}
      />

      <Tabs.Screen
        name="stats"
        options={{
          title: t('header.stats'),
          tabBarIcon: ({ focused }) => <Ionicons name="stats-chart" size={32} color={tabIconColor(focused)} />,
        }}
      />

      <Tabs.Screen
        name="impex"
        options={{
          title: t('header.impex'),
          tabBarIcon: ({ focused }) => <MaterialIcons name="import-export" size={32} color={tabIconColor(focused)} />,
        }}
      />
    </Tabs>
  )
}

export default AppTabs
