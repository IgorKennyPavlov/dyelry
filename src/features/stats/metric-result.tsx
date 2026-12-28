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
  target?: string
  seconds?: boolean
  range?: TRange
  result?: TResult
}

export const MetricResult = ({ work, metric, result, range, seconds, title, target }: IResultProps) => {
  const { t, i18n } = useTranslation()
  const value = work[metric]
  const heading = title && <Text className="text-base font-semibold text-content-primary">{title}</Text>
  const goal = target && (
    <Text className="text-content-primary">
      {t('progress.target')} {target}
    </Text>
  )
  if (result && typeof value !== 'number' && value[0] !== value[1]) {
    return (
      <View className={title ? 'flex-1 gap-1' : 'shrink gap-1'}>
        {heading}
        {goal}
        {value.map((n, index) => {
          const side = index === 0 ? 'left' : 'right'
          const amount = n === null ? '' : measuredValue(n, metric, i18n.language, t, range, seconds)
          return <StatusLabel key={side} prefix={t('enums.sides.' + side) + ' ' + amount} status={result[index]} />
        })}
      </View>
    )
  }
  const amount = <Text className="text-base text-content-primary">{metricValue(work, metric, i18n.language, t, range, seconds)}</Text>
  const status = result && result[0] !== 'unavailable' && <StatusLabel status={result[0]} />
  if (!title)
    return (
      <View className="shrink">
        {amount}
        {status}
      </View>
    )
  return (
    <View className="flex-1 gap-1">
      <View className="flex-row flex-wrap justify-between gap-x-2">
        {heading}
        {amount}
      </View>
      {(goal || status) && (
        <View className="flex-row flex-wrap justify-between gap-x-2">
          {goal}
          {status}
        </View>
      )}
    </View>
  )
}
