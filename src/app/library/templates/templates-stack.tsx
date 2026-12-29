import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { TemplatesScreen } from './templates-screen'

import { nestedStackScreenOptions } from '@/components/nested-stack-header'
import { WorkoutBrowseProvider } from '@/features/workouts/workout-browse-provider'
import { workoutScreens } from '@/features/workouts/workout-screens'

export const TemplatesStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  layout: ({ children }) => <WorkoutBrowseProvider isTemplate>{children}</WorkoutBrowseProvider>,
  screens: {
    TemplatesHome: { screen: TemplatesScreen, options: { headerShown: false } },
    ...workoutScreens,
  },
})
