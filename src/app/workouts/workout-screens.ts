import { ExerciseDetailScreen } from './exercise-detail/exercise-detail-screen'
import { ExerciseEditorScreen } from './exercise-editor/exercise-editor-screen'
import { DropEditor } from './sequences/drop-editor'
import { SequenceEditor } from './sequences/sequence-editor'
import { SupersetEditor } from './sequences/superset-editor'
import { SetEditorScreen } from './set-editor/set-editor-screen'
import { WorkoutDetailScreen } from './workout-detail/workout-detail-screen'
import { WorkoutEditorScreen } from './workout-editor/workout-editor-screen'

export const workoutScreens = {
  SupersetEditor,
  DropEditor,
  SequenceEditor,
  Workout: WorkoutDetailScreen,
  EditWorkout: WorkoutEditorScreen,
  Exercise: ExerciseDetailScreen,
  EditExercise: ExerciseEditorScreen,
  EditSet: SetEditorScreen,
}
