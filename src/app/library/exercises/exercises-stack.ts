import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { CreateMovementScreen } from './create-movement-screen'
import { ExercisesScreen } from './exercises-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { ExerciseDataEditor } from '@/app/exercise-data-editor/exercise-data-editor'

export const ExercisesStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  screens: {
    ExercisesHome: { screen: ExercisesScreen, options: { headerShown: false } },
    CreateMovement: CreateMovementScreen,
    ExerciseData: ExerciseDataEditor,
  },
})
