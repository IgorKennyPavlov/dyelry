import { useTranslation } from 'react-i18next'
import { View, Text } from 'react-native'

import type { IMuscleSummary } from './muscle-summary'
import { metricValue, type TMetric } from '../report/metric'

interface IResultProps {
  work: IMuscleSummary['total']
  metric: TMetric
  title?: string
  seconds?: boolean
}

export const MetricResult = ({ work, metric, seconds, title }: IResultProps) => {
  const { t, i18n } = useTranslation()
  return (
    <View className="shrink flex-row flex-wrap justify-between gap-1">
      {title && <Text className="text-base font-semibold text-content-primary">{title}</Text>}
      <Text className="text-base tabular-nums text-content-primary">{metricValue(work, metric, i18n.language, t, seconds)}</Text>
    </View>
  )
}
