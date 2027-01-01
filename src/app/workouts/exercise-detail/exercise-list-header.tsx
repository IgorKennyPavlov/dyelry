import { Text } from 'react-native'

import { RecentResults } from '../recent-results'

import type { IExerciseProps } from '@/shared/types'

interface IExerciseListHeaderProps {
  exercise: IExerciseProps
  showHistory: boolean
}

export const ExerciseListHeader = ({ exercise, showHistory }: IExerciseListHeaderProps) => (
  <>
    {!!exercise.guidance && <Text className="px-4 py-3 text-base text-content-primary">{exercise.guidance}</Text>}
    {showHistory && <RecentResults title={exercise.title} />}
  </>
)
