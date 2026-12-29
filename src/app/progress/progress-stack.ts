import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { ProgressScreen } from './progress-screen'
import { ReviewSetScreen } from './review-set-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { ExerciseDataEditor } from '@/app/exercise-data-editor/exercise-data-editor'

export const ProgressStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  screens: {
    ProgressHome: { screen: ProgressScreen, options: { headerShown: false } },
    ExerciseData: ExerciseDataEditor,
    ReviewSet: ReviewSetScreen,
  },
})
