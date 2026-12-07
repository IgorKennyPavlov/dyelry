import { useLocalSearchParams } from 'expo-router'

import { ExerciseEditor } from '@/features/workouts/exercises/exercise-editor'

type TExerciseEditorParams = { sessionID: string; exerciseID?: string }

const ExerciseEditorPage = () => {
  const { sessionID, exerciseID } = useLocalSearchParams<TExerciseEditorParams>()
  return <ExerciseEditor key={JSON.stringify([sessionID, exerciseID])} sessionID={sessionID} exerciseID={exerciseID} />
}

export default ExerciseEditorPage
