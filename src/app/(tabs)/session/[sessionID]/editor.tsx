import { useLocalSearchParams } from 'expo-router'

import { ExerciseEditor } from '@/features/workouts/exercises/exercise-editor'

const ExerciseEditorPage = () => {
  const { sessionID, exerciseID } = useLocalSearchParams<{ sessionID: string; exerciseID?: string }>()
  return <ExerciseEditor key={JSON.stringify([sessionID, exerciseID])} sessionID={sessionID} exerciseID={exerciseID} />
}

export default ExerciseEditorPage
