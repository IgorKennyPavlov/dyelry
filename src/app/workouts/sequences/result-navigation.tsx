import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import type { reviewPosition } from './follow'
import { useSessionNavigation } from '../use-workout-navigation'

import { ActionIcon } from '@/shared/components/action-icon'

interface IProps {
  review: NonNullable<ReturnType<typeof reviewPosition>>
  sessionID: string
  guided?: boolean
}

export const ResultNavigation = ({ review, sessionID, guided }: IProps) => {
  const { t } = useTranslation()
  const navigation = useSessionNavigation()
  const { index, row, performed, seq } = review
  if (!row) return null

  const position = [row.round && t('sequence.round') + ' ' + row.round, t('sequence.position') + ' ' + (row.index + 1) + '/' + seq.order.length]
    .filter(Boolean)
    .join(' · ')

  if (performed.length === 1)
    return (
      <Text className="mb-2 text-base font-semibold text-content-primary">
        {seq.title} · {position}
      </Text>
    )

  const arrow = (step: -1 | 1) => {
    const target = performed[index + step]

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(step < 0 ? 'sequence.previous' : 'sequence.next')}
        accessibilityState={{ disabled: !target }}
        disabled={!target}
        onPress={() => navigation.replace('EditSet', { sessionID, exerciseID: target.exerciseID, setID: target.setID, guided })}
        className={`w-14 min-h-[56px] items-center justify-center rounded-xl bg-surface-menu active:opacity-60 ${target ? '' : 'opacity-40'}`}
      >
        <ActionIcon name={step < 0 ? 'previous' : 'next'} size={24} className="!text-icon-affordance" />
      </Pressable>
    )
  }

  return (
    <View className="mb-2 flex-row items-center gap-2">
      {arrow(-1)}
      <View accessible className="flex-1">
        <Text numberOfLines={1} className="text-center text-base font-semibold text-content-primary">
          {seq.title}
        </Text>
        <Text className="text-center text-sm tabular-nums text-content-primary">{position}</Text>
      </View>
      {arrow(1)}
    </View>
  )
}
