import type { StaticScreenProps } from '@react-navigation/native'

import { SetEditor } from '@/features/workouts/sets/set-editor'
import type { TSetParams } from '@/features/workouts/sets/set-params'

export const ReviewSetScreen = ({ route }: StaticScreenProps<TSetParams>) => <SetEditor {...route.params} fromProgress />
