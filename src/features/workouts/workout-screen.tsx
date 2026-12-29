import type { StaticScreenProps } from '@react-navigation/native'

import { Session } from './session'
import { useIsTemplate } from './workout-browse-provider'

export type TWorkoutParams = { sessionID: string }
export const WorkoutScreen = ({ route }: StaticScreenProps<TWorkoutParams>) => <Session {...route.params} isTemplate={useIsTemplate()} />
