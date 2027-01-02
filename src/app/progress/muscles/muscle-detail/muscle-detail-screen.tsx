import type { StaticScreenProps } from '@react-navigation/native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { summarizeMuscles } from '../muscle-summary'
import { MuscleDetail } from './muscle-detail'
import { MuscleMetricSelector } from '../muscle-metric-selector'
import { MuscleTrendChart } from './muscle-trend-chart/muscle-trend-chart'

import { LoadWarning } from '@/app/components/load-warning'
import { useProgress } from '@/app/progress/progress-provider'
import { Breakdown } from '@/app/progress/report/breakdown'
import { matches } from '@/app/progress/report/rank-results'
import { ReportDetail } from '@/app/progress/report/report-detail'
import { getReport } from '@/app/progress/report/workload'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { musclesReport } from '@/app/progress/sharing/workload'
import { MusclesReadable, type TMuscle } from '@/shared/constants'
import { loadIssues } from '@/shared/load-issues'

type TMuscleDetailParams = { muscle: TMuscle }

export const MuscleDetailScreen = ({ route }: StaticScreenProps<TMuscleDetailParams>) => {
  const { t } = useTranslation()
  const { muscle } = route.params
  const source = useProgress()
  const { report, range, weekly, metric, sessions, periodSessions, exerciseData, summaries } = source
  const [filter, setFilter] = useState('')
  const data = useMemo(() => {
    if (!filter.trim()) return exerciseData
    return Object.fromEntries(Object.entries(exerciseData).filter(([name]) => matches(name, filter)))
  }, [exerciseData, filter])
  const summary = useMemo(() => {
    if (data === exerciseData) return summaries.get(muscle)!
    return summarizeMuscles(getReport(periodSessions, data), range).get(muscle)!
  }, [data, exerciseData, muscle, periodSessions, range, summaries])

  const name = t(MusclesReadable.get(muscle) ?? '')
  const recorded = report.muscles.find((row) => row.muscle === muscle)
  return (
    <ReportDetail title={name}>
      <MuscleMetricSelector />
      <ShareButton select={() => musclesReport({ periodSessions, exerciseData: data, range }, metric, [{ id: muscle, summary }], t)} />
      {!weekly && recorded && (
        <>
          <MuscleTrendChart muscle={muscle} sessions={sessions} exerciseData={data} range={range} metric={metric} />
        </>
      )}
      <MuscleDetail
        summary={summary}
        weekly={weekly}
        volumeWarning={<LoadWarning progress issues={loadIssues(periodSessions, data, { muscle, metric: 'volume' })} />}
      >
        {recorded && (
          <View>
            <LoadWarning progress issues={loadIssues(periodSessions, data, { muscle, metric: 'exposure' })} />
          </View>
        )}
      </MuscleDetail>
      {recorded ? (
        <Breakdown selected={recorded} movements={report.movements} query={filter} onChange={setFilter} />
      ) : (
        <Text className="text-content-primary">{t('progress.empty')}</Text>
      )}
    </ReportDetail>
  )
}
