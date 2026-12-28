import { useLocalSearchParams } from 'expo-router'

import { SetEditor } from '@/features/workouts/sets/set-editor'

type TReviewParams = { sessionID: string; exerciseID: string; setID: string }
export default function ReviewSet() {
  const { sessionID, exerciseID, setID } = useLocalSearchParams<TReviewParams>()
  return <SetEditor fromProgress sessionID={sessionID} exerciseID={exerciseID} setID={setID} />
}
