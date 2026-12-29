import { ExerciseEditor } from './exercises/exercise-editor'
import { ExerciseScreen } from './exercises/exercise-screen'
import { SessionEditor } from './session-editor'
import { SetEditorScreen } from './sets/set-editor-screen'
import { WorkoutScreen } from './workout-screen'

export const workoutScreens = {
  Workout: WorkoutScreen,
  EditWorkout: SessionEditor,
  Exercise: ExerciseScreen,
  EditExercise: ExerciseEditor,
  EditSet: SetEditorScreen,
}
