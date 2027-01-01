import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { CreateMovementScreen } from './create-movement-screen'
import { ExercisesScreen } from './exercises-screen'
import { RenameMovementScreen } from './rename-movement-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { ExerciseDataEditorScreen } from '@/app/exercise-data-editor/exercise-data-editor-screen'

export const ExercisesStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  screens: {
    ExercisesHome: { screen: ExercisesScreen, options: { headerShown: false } },
    CreateMovement: CreateMovementScreen,
    RenameMovement: RenameMovementScreen,
    ExerciseData: ExerciseDataEditorScreen,
  },
})
