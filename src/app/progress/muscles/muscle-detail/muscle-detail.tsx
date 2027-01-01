import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { MetricResult } from '../metric-result'
import type { IMuscleSummary } from '../muscle-summary'

import { metrics, metricValue } from '@/app/progress/report/metric'
import { ReportSection } from '@/app/progress/report/report-section'

interface IDetailProps {
  summary: IMuscleSummary
  weekly: boolean
  volumeWarning: ReactNode
  children?: ReactNode
}

export const MuscleDetail = ({ summary, weekly, volumeWarning, children }: IDetailProps) => {
  const { t, i18n } = useTranslation()
  return (
    <ReportSection title={t(weekly ? 'progress.workload' : 'trend.periodTotal')}>
      {metrics.map((metric) => (
        <View key={metric} className="gap-1 py-2">
          <MetricResult
            title={t(metric === 'tension' || metric === 'exposure' ? 'list.stats.' + metric : 'progress.' + metric)}
            seconds
            work={summary.total}
            metric={metric}
          />
          {metric === 'volume' && volumeWarning}
          {metric === 'volume' && summary.total.volume.every((value) => value === null) && (
            <Text className="text-content-primary">{t('progress.repRequired')}</Text>
          )}
          {summary.weekly && (
            <Text className="text-content-primary">{t('progress.weekly', { value: metricValue(summary.weekly, metric, i18n.language, t) })}</Text>
          )}
        </View>
      ))}
      {children}
    </ReportSection>
  )
}
