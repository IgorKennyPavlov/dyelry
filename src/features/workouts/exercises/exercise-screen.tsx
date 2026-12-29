import type { StaticScreenProps } from '@react-navigation/native'

import { Exercise } from './exercise'
import { useIsTemplate } from '../workout-browse-provider'

export type TExerciseParams = { sessionID: string; exerciseID: string }
export const ExerciseScreen = ({ route }: StaticScreenProps<TExerciseParams>) => <Exercise {...route.params} isTemplate={useIsTemplate()} />
