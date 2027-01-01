import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { formatElapsed } from '@/app/sessions/set-timer/timer-state'

interface IProps {
  duration?: number
  isTimed: boolean
  timer?: number
  restAfter?: number
}

export const ResultTimes = ({ duration, isTimed, timer, restAfter }: IProps) => {
  const { t } = useTranslation()

  return (
    <View className="flex-row flex-wrap gap-x-5 mt-2">
      <Text className="text-lg text-content-primary tabular-nums">
        {t('label.duration')} {duration === undefined ? '--' : t('units.seconds', { value: isTimed ? Math.round(duration) : Math.floor(duration) })}
      </Text>
      {timer !== undefined && (
        <Text className="text-lg tabular-nums text-timer-rest">
          {t('workout.rest')} {t('units.seconds', { value: timer })}
          {restAfter !== undefined ? ' / ' + formatElapsed(restAfter) : ''}
        </Text>
      )}
    </View>
  )
}
