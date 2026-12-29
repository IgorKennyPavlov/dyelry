import type { StaticScreenProps } from '@react-navigation/native'

import { SetEditor } from './set-editor'
import { useIsTemplate } from '../workout-browse-provider'

import type { TSetParams } from '@/features/workouts/sets/set-params'

export const SetEditorScreen = ({ route }: StaticScreenProps<TSetParams>) => <SetEditor {...route.params} isTemplate={useIsTemplate()} />
