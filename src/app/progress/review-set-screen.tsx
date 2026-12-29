import type { StaticScreenProps } from '@react-navigation/native'

import { SetEditor } from '@/app/workouts/set-editor/set-editor'
import type { TSetParams } from '@/app/workouts/set-editor/set-params'

export const ReviewSetScreen = ({ route }: StaticScreenProps<TSetParams>) => <SetEditor {...route.params} fromProgress />
