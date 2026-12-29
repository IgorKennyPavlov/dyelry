import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { SessionsScreen } from './sessions-screen'

import { nestedStackScreenOptions } from '@/components/nested-stack-header'
import { Timer } from '@/features/workouts/session/timer'
import { WorkoutBrowseProvider } from '@/features/workouts/workout-browse-provider'
import { workoutScreens } from '@/features/workouts/workout-screens'

export const SessionsStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  layout: ({ children }) => <WorkoutBrowseProvider>{children}</WorkoutBrowseProvider>,
  screens: {
    SessionsHome: { screen: SessionsScreen, options: { headerShown: false } },
    ...workoutScreens,
    SetTimer: { screen: Timer, options: { headerShown: false } },
  },
})
