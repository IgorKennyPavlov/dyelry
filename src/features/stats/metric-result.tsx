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
  title?: string
  seconds?: boolean
  range?: TRange
  result?: TResult
}

export const MetricResult = ({ work, metric, result, range, seconds, title }: IResultProps) => {
  const { t, i18n } = useTranslation()
  const value = work[metric]
  const heading = title && <Text className="text-base font-semibold text-content-primary">{title}</Text>
  if (result && typeof value !== 'number' && value[0] !== value[1]) {
    return (
      <View className={title ? 'gap-1' : 'shrink gap-1'}>
        {heading}
        {value.map((n, index) => {
          const side = index === 0 ? 'left' : 'right'
          const amount = n === null ? '' : measuredValue(n, metric, i18n.language, t, range, seconds)
          return <StatusLabel key={side} prefix={t('enums.sides.' + side) + ' ' + amount} status={result[index]} />
        })}
      </View>
    )
  }
  const amount = metricValue(work, metric, i18n.language, t, range, seconds)
  const status = result && result[0] !== 'unavailable' && <StatusLabel status={result[0]} />
  if (!title)
    return (
      <View className="shrink">
        <Text className="text-base text-content-primary">{amount}</Text>
        {status}
      </View>
    )
  return (
    <View className="flex-row items-center gap-2">
      <View className="flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
        {heading}
        {status}
      </View>
      <Text className="max-w-[60%] text-right text-base tabular-nums text-content-primary">{amount}</Text>
    </View>
  )
}
