import { useLocalSearchParams } from 'expo-router'

import { ExerciseDataEditor } from '@/features/exercise-data/exercise-data-editor'

const ExerciseDataEditorPage = () => {
  const { exerciseTitle } = useLocalSearchParams<{ exerciseTitle: string }>()
  return <ExerciseDataEditor key={exerciseTitle} exerciseTitle={exerciseTitle} />
}

export default ExerciseDataEditorPage
