import { useTranslation } from 'react-i18next'
import { View, Text } from 'react-native'

import type { reviewPosition } from './follow'
import { useSessionNavigation } from '../use-workout-navigation'

import { ActionButton } from '@/shared/components/action-button'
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
  const move = (i: number) => {
    const { exerciseID, setID } = performed[i]
    navigation.replace('EditSet', { sessionID, exerciseID, setID, guided })
  }
  return (
    <View className="gap-1 mb-2">
      <Text className="text-base font-semibold text-content-primary">
        {[seq.title, row.round && t('sequence.round') + ' ' + row.round, t('sequence.position') + ' ' + (row.index + 1) + '/' + seq.order.length]
          .filter(Boolean)
          .join(' · ')}
      </Text>
      {performed.length > 1 && (
        <View className="flex-row gap-2">
          <ActionButton
            rounded
            fillRow
            title="←"
            accessibilityLabel={t('sequence.previous')}
            tone="secondary"
            disabled={index < 1}
            onPress={() => move(index - 1)}
          />
          <ActionButton
            rounded
            fillRow
            title="→"
            accessibilityLabel={t('sequence.next')}
            tone="secondary"
            disabled={index === performed.length - 1}
            onPress={() => move(index + 1)}
          />
        </View>
      )}
    </View>
  )
}
