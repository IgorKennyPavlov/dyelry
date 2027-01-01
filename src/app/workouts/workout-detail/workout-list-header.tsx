import { Text, View } from 'react-native'

import { SequenceActions } from './sequence-actions'

import type { ISessionProps } from '@/shared/types'

interface IWorkoutListHeaderProps {
  workout: ISessionProps
  isTemplate?: boolean
}

export const WorkoutListHeader = ({ workout, isTemplate }: IWorkoutListHeaderProps) => (
  <>
    {!!workout.guidance && <Text className="px-4 py-3 text-base text-content-primary">{workout.guidance}</Text>}

    {!!workout.sequences?.length && (
      <View className="gap-2 px-4 my-2">
        {workout.sequences.map((sequence) => (
          <SequenceActions key={sequence.id} workout={workout} sequence={sequence} isTemplate={isTemplate} />
        ))}
      </View>
    )}
  </>
)
