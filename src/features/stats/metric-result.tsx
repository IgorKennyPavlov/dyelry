import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { TResult } from './comparison'
import { measuredValue, metricValue, type TMetric } from './metric'
import type { IMuscleSummary } from './muscle-summary'
import { StatusLabel } from './status-label'

import type { TRange } from '@/store/persistent-store/weekly-targets'

interface IResultProps {
  work: IMuscleSummary['total']
  metric: TMetric
  seconds?: boolean
  range?: TRange
  result?: TResult
}

export const MetricResult = ({ work, metric, result, range, seconds }: IResultProps) => {
  const { t, i18n } = useTranslation()
  const value = work[metric]
  if (result && typeof value !== 'number' && value[0] !== value[1]) {
    return (
      <View className="shrink gap-1">
        {value.map((n, index) => {
          const side = index === 0 ? 'left' : 'right'
          const amount = n === null ? '' : measuredValue(n, metric, i18n.language, t, range, seconds)
          return <StatusLabel key={side} prefix={t('enums.sides.' + side) + ' ' + amount} status={result[index]} />
        })}
      </View>
    )
  }
  return (
    <View className="shrink">
      <Text className="text-base text-content-primary">{metricValue(work, metric, i18n.language, t, range, seconds)}</Text>
      {result && result[0] !== 'unavailable' && <StatusLabel status={result[0]} />}
    </View>
  )
}
