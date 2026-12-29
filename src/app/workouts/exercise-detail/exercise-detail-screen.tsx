import type { StaticScreenProps } from '@react-navigation/native'

import { ExerciseDetail } from './exercise-detail'
import { useIsTemplate } from '../workout-browse-provider'

export type TExerciseParams = { sessionID: string; exerciseID: string }
export const ExerciseDetailScreen = ({ route }: StaticScreenProps<TExerciseParams>) => (
  <ExerciseDetail {...route.params} isTemplate={useIsTemplate()} />
)
