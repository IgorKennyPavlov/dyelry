import Ionicons from '@expo/vector-icons/Ionicons'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { Tabs, useFocusEffect, useRouter, useSegments } from 'expo-router'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { ProfileMenu } from '@/features/profiles/profile-menu'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

export const unstable_settings = { anchor: 'session' }

const AppTabs = () => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const getTabIconClassName = (focused: boolean) => (focused ? '!text-tab-active' : '!text-tab-inactive')
  const router = useRouter()
  const segments = useSegments()
  const activeUser = useUsersStore(getActiveUsername)
  const isSetTimer = segments.join('/') === '(tabs)/session/[sessionID]/exercise/[exerciseID]/set/timer'

  useFocusEffect(
    useCallback(() => {
      // A warm link can enter this layout over a picker with an in-progress draft.
      if (!activeUser) router.dismissTo('/')
    }, [activeUser, router]),
  )

  if (!activeUser) return null

  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerStyle: { backgroundColor: colors.header.surface },
        headerTintColor: colors.header.foreground,
        tabBarActiveTintColor: colors.tab.active,
        tabBarInactiveTintColor: colors.tab.inactive,
        tabBarHideOnKeyboard: true,
        tabBarStyle: { display: isSetTimer ? 'none' : 'flex' },
        headerRight: () => <ProfileMenu />,
      }}
    >
      <Tabs.Screen
        name="session"
        options={{
          title: t('header.sessionList'),
          tabBarIcon: ({ focused }) => <Ionicons name="list-outline" size={32} className={getTabIconClassName(focused)} />,
        }}
      />

      <Tabs.Screen
        name="template"
        options={{
          title: t('header.templates'),
          tabBarIcon: ({ focused }) => <MaterialIcons name="schema" size={32} className={getTabIconClassName(focused)} />,
        }}
      />

      <Tabs.Screen
        name="exercise-data"
        options={{
          title: t('header.exerciseData'),
          tabBarIcon: ({ focused }) => <MaterialIcons name="construction" size={32} className={getTabIconClassName(focused)} />,
        }}
      />

      <Tabs.Screen
        name="stats"
        options={{
          title: t('header.stats'),
          tabBarIcon: ({ focused }) => <Ionicons name="stats-chart" size={32} className={getTabIconClassName(focused)} />,
        }}
      />

      <Tabs.Screen
        name="impex"
        options={{
          title: t('header.impex'),
          tabBarIcon: ({ focused }) => <MaterialIcons name="import-export" size={32} className={getTabIconClassName(focused)} />,
        }}
      />
    </Tabs>
  )
}

export default AppTabs
