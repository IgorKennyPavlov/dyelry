import { useLocalSearchParams } from 'expo-router'

import { ExerciseEditor } from '@/features/workouts/exercises/exercise-editor'

const TemplateExerciseEditorPage = () => {
  const { sessionID, exerciseID } = useLocalSearchParams<{ sessionID: string; exerciseID?: string }>()
  return <ExerciseEditor key={JSON.stringify([sessionID, exerciseID])} sessionID={sessionID} exerciseID={exerciseID} isTemplate />
}

export default TemplateExerciseEditorPage
