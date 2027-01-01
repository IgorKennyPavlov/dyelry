import { ExerciseDetailScreen } from './exercise-detail/exercise-detail-screen'
import { ExerciseEditorScreen } from './exercise-editor/exercise-editor-screen'
import { DropSetEditorScreen } from './sequences/drop-set-editor-screen'
import { SequenceEditorScreen } from './sequences/sequence-editor-screen'
import { SupersetEditorScreen } from './sequences/superset-editor-screen'
import { SetEditorScreen } from './set-editor/set-editor-screen'
import { WorkoutDetailScreen } from './workout-detail/workout-detail-screen'
import { WorkoutEditorScreen } from './workout-editor/workout-editor-screen'

export const workoutScreens = {
  Workout: WorkoutDetailScreen,
  EditWorkout: WorkoutEditorScreen,
  Exercise: ExerciseDetailScreen,
  EditExercise: ExerciseEditorScreen,
  EditSet: SetEditorScreen,
  EditSuperset: SupersetEditorScreen,
  EditDropSet: DropSetEditorScreen,
  EditSequence: SequenceEditorScreen,
}
