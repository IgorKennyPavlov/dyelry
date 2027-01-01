import Ionicons from '@expo/vector-icons/Ionicons'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { PlatformPressable } from '@react-navigation/elements'
import { getFocusedRouteNameFromRoute } from '@react-navigation/native'
import { useTranslation } from 'react-i18next'
import { Text, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { LibraryTabs } from './library/library-tabs'
import { ProgressStack } from './progress/progress-stack'
import { SessionsStack } from './sessions/sessions-stack'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'

const icons = { Sessions: 'calendar-outline', Library: 'library-outline', Progress: 'bar-chart-outline' } as const
const titles = { Sessions: 'header.sessionList', Library: 'header.library', Progress: 'header.stats' } as const

export const TrainingTabs = createBottomTabNavigator({
  id: 'Training',
  backBehavior: 'initialRoute',
  initialRouteName: 'Sessions',
  screens: { Sessions: SessionsStack, Library: LibraryTabs, Progress: ProgressStack },
}).with(function TrainingOptions({ Navigator }) {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const { bottom } = useSafeAreaInsets()
  const { fontScale } = useWindowDimensions()
  return (
    <Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        title: t(titles[route.name]),
        tabBarButton: ({ style, ...props }) => <PlatformPressable {...props} style={[style, { justifyContent: 'center' }]} />,
        tabBarIcon: ({ color }) => <Ionicons name={icons[route.name]} color={color} size={route.name === 'Progress' ? 22 : 24} />,
        tabBarLabelPosition: 'below-icon',
        tabBarLabel: ({ children, color, focused }) => (
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color }} className={focused ? 'text-xs font-bold' : 'text-xs font-medium'}>
            {children}
          </Text>
        ),
        tabBarActiveTintColor: colors.tab.active,
        tabBarInactiveTintColor: colors.tab.inactive,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          height: bottom + 48 + 16 * fontScale,
          display: route.name === 'Sessions' && getFocusedRouteNameFromRoute(route) === 'SetTimer' ? 'none' : 'flex',
        },
      })}
    />
  )
})
