import { View } from 'react-native'

import { progress } from '../sequences/follow'
import { GroupHistory } from '../sequences/group-history'
import { useSessionNavigation, useWorkoutNavigation } from '../use-workout-navigation'

import { ActionButton } from '@/shared/components/action-button'
import type { TSequence } from '@/shared/sequences'
import type { ISessionProps } from '@/shared/types'
import { useExerciseDataStore } from '@/store/exercise-data-store'

interface ISequenceActionsProps {
  workout: ISessionProps
  sequence: TSequence
  isTemplate?: boolean
}

export const SequenceActions = ({ workout, sequence, isTemplate }: ISequenceActionsProps) => {
  const navigation = useWorkoutNavigation()
  const sessions = useSessionNavigation()
  const settings = useExerciseDataStore((s) => s.exerciseData)

  const params = { sessionID: workout.id, sequenceID: sequence.id }
  const title = sequence.title + ' · ' + sequence.order.length

  if (isTemplate) {
    return <ActionButton rounded tone="secondary" icon="edit" title={title} onPress={() => navigation.push('EditSequence', params)} />
  }

  const { next, pending } = progress(workout, sequence, settings)

  return (
    <View className="gap-2">
      {(next || pending.length > 0) && (
        <ActionButton rounded tone="secondary" icon="start" title={title} onPress={() => sessions.push('RunSequence', params)} />
      )}

      {sequence.groups.map((group) => (
        <GroupHistory key={group.id} workout={workout} seq={sequence} group={group} />
      ))}
    </View>
  )
}
