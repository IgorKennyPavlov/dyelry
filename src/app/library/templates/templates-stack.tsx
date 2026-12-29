import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { TemplatesScreen } from './templates-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { WorkoutBrowseProvider } from '@/app/workouts/workout-browse-provider'
import { workoutScreens } from '@/app/workouts/workout-screens'

export const TemplatesStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  layout: ({ children }) => <WorkoutBrowseProvider isTemplate>{children}</WorkoutBrowseProvider>,
  screens: {
    TemplatesHome: { screen: TemplatesScreen, options: { headerShown: false } },
    ...workoutScreens,
  },
})
