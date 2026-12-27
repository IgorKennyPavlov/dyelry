import { useLocalSearchParams } from 'expo-router'

import { ExerciseDataEditor } from '@/features/exercise-data/exercise-data-editor'

type TExerciseDataEditorParams = { exerciseTitle: string }

const ExerciseDataEditorPage = () => {
  const { exerciseTitle } = useLocalSearchParams<TExerciseDataEditorParams>()
  return <ExerciseDataEditor key={exerciseTitle} exerciseTitle={exerciseTitle} />
}

export default ExerciseDataEditorPage
