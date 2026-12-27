import { useRoute } from 'expo-router'

import { ExerciseDataEditor } from '@/features/exercise-data/exercise-data-editor'

type TExerciseDataEditorParams = { exerciseTitle: string }

const ExerciseDataEditorPage = () => {
  // The path segment is already decoded. Keep literal percent escapes in saved titles.
  const { exerciseTitle } = useRoute().params as TExerciseDataEditorParams
  return <ExerciseDataEditor fromProgress key={exerciseTitle} exerciseTitle={exerciseTitle} />
}

export default ExerciseDataEditorPage
