import { Stack } from 'expo-router'

import { nestedStackScreenOptions } from '@/components/nested-stack-header'
import { WorkoutBrowseProvider } from '@/features/workouts/workout-browse-provider'
import { EXERCISE_DETAIL_ROUTE, getWorkoutDetailID, WORKOUT_DETAIL_ROUTE } from '@/features/workouts/workout-routes'

export const unstable_settings = { anchor: 'index' }

const TemplateListLayout = () => {
  return (
    <WorkoutBrowseProvider>
      <Stack screenOptions={nestedStackScreenOptions}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name={WORKOUT_DETAIL_ROUTE} dangerouslySingular={getWorkoutDetailID} />
        <Stack.Screen name={EXERCISE_DETAIL_ROUTE} dangerouslySingular={getWorkoutDetailID} />
      </Stack>
    </WorkoutBrowseProvider>
  )
}

export default TemplateListLayout
