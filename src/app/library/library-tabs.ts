import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'

import { ExercisesStack } from './exercises/exercises-stack'
import { TemplatesStack } from './templates/templates-stack'

export const LibraryTabs = createBottomTabNavigator({
  backBehavior: 'none',
  screenOptions: { headerShown: false },
  tabBar: () => null,
  screens: { Templates: TemplatesStack, Exercises: ExercisesStack },
})
