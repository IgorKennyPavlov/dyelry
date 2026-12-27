import { useLocalSearchParams } from 'expo-router'

import { TimerAttempt, type TTimerParams } from './timer-attempt'

export const Timer = () => {
  const params = useLocalSearchParams<TTimerParams>()
  return <TimerAttempt key={JSON.stringify([params.sessionID, params.exerciseID, params.setID])} {...params} />
}
