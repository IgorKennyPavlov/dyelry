import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, Pressable } from 'react-native'

import { PrescriptionText } from '../prescription-text'
import { useSessionNavigation } from '../use-workout-navigation'

import { DeleteButton } from '@/shared/components/delete-button'
import { getCompletedSetSeconds } from '@/shared/helpers'
import { changeMembership, sequenceRows, type TSequence, type TGroup } from '@/shared/sequences'
import type { ISessionProps } from '@/shared/types'
import { useSessionsStore } from '@/store/sessions-store'
interface IProps {
  workout: ISessionProps
  seq: TSequence
  group: TGroup
}
export const GroupHistory = ({ workout, seq, group }: IProps) => {
  const [expanded, expand] = useState(false)
  const { t } = useTranslation()
  const navigation = useSessionNavigation()
  const rows = sequenceRows(workout, seq)
    .filter((r) => r.set.end && r.groups.some((g) => g.id === group.id))
    .sort((a, b) => Number(a.set.end) - Number(b.set.end))
  if (!rows.length) return null
  const dissolve = () => useSessionsStore.getState().editSession(workout.id, { sequences: changeMembership(workout, {}, [group.id]).sequences })
  return (
    <View className="px-3 py-1 bg-surface-menu rounded-xl">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => expand(!expanded)}
        className="min-h-[48px] justify-center"
      >
        <Text className="text-content-primary text-base font-bold">
          {group.title} · {rows.length} {expanded ? '▴' : '▾'}
        </Text>
      </Pressable>
      {expanded && (
        <>
          {rows.map(({ exercise, set, number, round, index }) => {
            const load = set.bodyLoad
            const label = [round && t('sequence.round') + ' ' + round, exercise.title + ' #' + number].filter(Boolean).join(' · ')
            const details = [
              typeof set.weight === 'number' && t('workout.kg', { value: set.weight }),
              load && t('bodyweight.' + load.kind) + (load.kind === 'only' ? '' : ' ' + load.amount),
              typeof set.reps === 'number' && t('workout.reps', { value: set.reps }),
              t('units.seconds', { value: getCompletedSetSeconds(set) }),
            ].filter(Boolean)
            return (
              <Pressable
                key={index}
                accessibilityRole="button"
                className="min-h-[48px] py-2 border-t border-outline-row"
                onPress={() => navigation.push('EditSet', { sessionID: workout.id, exerciseID: exercise.id, setID: set.id })}
              >
                <Text className="text-base text-content-primary font-semibold">{label}</Text>
                <PrescriptionText value={set.prescription} />
                <Text className="text-base text-content-primary">{details.join(' · ')}</Text>
              </Pressable>
            )
          })}
          <DeleteButton rounded title={t('sequence.dissolve') + ' · ' + group.title} onConfirm={dissolve} />
        </>
      )}
    </View>
  )
}
