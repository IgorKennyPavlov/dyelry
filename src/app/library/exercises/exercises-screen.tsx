import { ExerciseData } from './exercise-data'

import { TrainingRoot } from '@/app/components/training-root'

export const ExercisesScreen = () => (
  <TrainingRoot titleKey="library" section="exercise-data">
    <ExerciseData />
  </TrainingRoot>
)
