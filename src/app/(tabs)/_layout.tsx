import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs, useFocusEffect, useRouter, useSegments } from 'expo-router'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

export const unstable_settings = { anchor: 'session' }

const getTabIconClassName = (focused: boolean) => (focused ? '!text-tab-active' : '!text-tab-inactive')

const AppTabs = () => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const { bottom } = useSafeAreaInsets()
  const { fontScale } = useWindowDimensions()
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
        headerShown: false,
        tabBarLabelPosition: 'below-icon',
        tabBarLabel: ({ children, color, focused }) => (
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color }} className={focused ? 'text-xs font-bold' : 'text-xs font-medium'}>
            {children}
          </Text>
        ),
        tabBarActiveTintColor: colors.tab.active,
        tabBarInactiveTintColor: colors.tab.inactive,
        tabBarHideOnKeyboard: true,
        tabBarStyle: { height: bottom + 48 + 16 * fontScale, display: isSetTimer ? 'none' : 'flex' },
      }}
    >
      <Tabs.Screen
        name="session"
        options={{
          title: t('header.sessionList'),
          tabBarIcon: ({ focused }) => <Ionicons name="calendar-outline" size={24} className={getTabIconClassName(focused)} />,
        }}
      />
      <Tabs.Screen
        name="(library)"
        options={{
          title: t('header.library'),
          tabBarIcon: ({ focused }) => <Ionicons name="library-outline" size={24} className={getTabIconClassName(focused)} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: t('header.stats'),
          tabBarIcon: ({ focused }) => <Ionicons name="stats-chart-outline" size={24} className={getTabIconClassName(focused)} />,
        }}
      />
    </Tabs>
  )
}
export default AppTabs
