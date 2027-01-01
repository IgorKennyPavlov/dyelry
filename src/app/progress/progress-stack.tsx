import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { ExerciseDetailScreen } from './exercises/exercise-detail/exercise-detail-screen'
import { MuscleDetailScreen } from './muscles/muscle-detail/muscle-detail-screen'
import { ProgressProvider } from './progress-provider'
import { ProgressScreen } from './progress-screen'
import { ReviewSetScreen } from './review-set-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { ExerciseDataEditorScreen } from '@/app/exercise-data-editor/exercise-data-editor-screen'

export const ProgressStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  layout: ({ children }) => <ProgressProvider>{children}</ProgressProvider>,
  screens: {
    ProgressHome: { screen: ProgressScreen, options: { headerShown: false } },
    MuscleDetail: MuscleDetailScreen,
    ExerciseDetail: ExerciseDetailScreen,
    ExerciseData: ExerciseDataEditorScreen,
    ReviewSet: ReviewSetScreen,
  },
})
