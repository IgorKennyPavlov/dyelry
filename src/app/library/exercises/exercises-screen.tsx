import { TrainingRoot } from '@/components/training-root'
import { ExerciseData } from '@/features/exercise-data/exercise-data'

export const ExercisesScreen = () => (
  <TrainingRoot titleKey="library" section="exercise-data">
    <ExerciseData />
  </TrainingRoot>
)
