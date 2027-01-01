import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { SessionsScreen } from './sessions-screen'
import { SetTimerScreen } from './set-timer/set-timer-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { RunSequenceScreen } from '@/app/workouts/sequences/run-sequence-screen'
import { WorkoutBrowseProvider } from '@/app/workouts/workout-browse-provider'
import { workoutScreens } from '@/app/workouts/workout-screens'

export const SessionsStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  layout: ({ children }) => <WorkoutBrowseProvider>{children}</WorkoutBrowseProvider>,
  screens: {
    SessionsHome: { screen: SessionsScreen, options: { headerShown: false } },
    ...workoutScreens,
    RunSequence: { screen: RunSequenceScreen, options: { headerShown: false } },
    SetTimer: { screen: SetTimerScreen, options: { headerShown: false } },
  },
})
