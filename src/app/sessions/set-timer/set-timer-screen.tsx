import type { StaticScreenProps } from '@react-navigation/native'

import { TimerAttempt, type TTimerParams } from './timer-attempt'

export const SetTimerScreen = ({ route }: StaticScreenProps<TTimerParams>) => <TimerAttempt {...route.params} />
