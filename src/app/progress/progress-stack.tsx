import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { ExerciseDetailScreen } from './exercises/exercise-detail/exercise-detail-screen'
import { MuscleDetailScreen } from './muscles/muscle-detail/muscle-detail-screen'
import { useEnabled } from './overview/game-provider'
import { HallScreen } from './overview/hall-screen'
import { MedalsScreen } from './overview/medals-screen'
import { ProgressLayout } from './progress-layout'
import { ProgressScreen } from './progress-screen'
import { ReviewSetScreen } from './review-set-screen'

import { nestedStackScreenOptions } from '@/app/components/nested-stack-header'
import { ExerciseDataEditorScreen } from '@/app/exercise-data-editor/exercise-data-editor-screen'

export const ProgressStack = createNativeStackNavigator({
  screenOptions: nestedStackScreenOptions,
  layout: ({ children }) => <ProgressLayout>{children}</ProgressLayout>,
  screens: {
    ProgressHome: { screen: ProgressScreen, options: { headerShown: false } },
    Hall: { screen: HallScreen, if: useEnabled },
    Medals: { screen: MedalsScreen, if: useEnabled },
    MuscleDetail: MuscleDetailScreen,
    ExerciseDetail: ExerciseDetailScreen,
    ExerciseData: ExerciseDataEditorScreen,
    ReviewSet: ReviewSetScreen,
  },
})
