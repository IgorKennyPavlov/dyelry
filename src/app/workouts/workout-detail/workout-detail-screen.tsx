import type { StaticScreenProps } from '@react-navigation/native'

import { WorkoutDetail } from './workout-detail'
import { useIsTemplate } from '../workout-browse-provider'

export type TWorkoutParams = { sessionID: string }
export const WorkoutDetailScreen = ({ route }: StaticScreenProps<TWorkoutParams>) => <WorkoutDetail {...route.params} isTemplate={useIsTemplate()} />
