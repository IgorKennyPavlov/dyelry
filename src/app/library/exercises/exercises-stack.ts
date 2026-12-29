import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { ExercisesScreen } from './exercises-screen'

import { nestedStackScreenOptions } from '@/components/nested-stack-header'
import { ExerciseDataEditor } from '@/features/exercise-data/exercise-data-editor'

export const ExercisesStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  screens: {
    ExercisesHome: { screen: ExercisesScreen, options: { headerShown: false } },
    ExerciseData: ExerciseDataEditor,
  },
})
