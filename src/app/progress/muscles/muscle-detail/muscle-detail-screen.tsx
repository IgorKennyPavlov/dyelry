import type { StaticScreenProps } from '@react-navigation/native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { LoadExposure } from './load-exposure'
import { MuscleDetail } from './muscle-detail'
import { MuscleMetricSelector } from '../muscle-metric-selector'
import { MuscleTrendChart } from './muscle-trend-chart/muscle-trend-chart'

import { LoadWarning } from '@/app/components/load-warning'
import { useProgress } from '@/app/progress/progress-provider'
import { Breakdown } from '@/app/progress/report/breakdown'
import { ReportDetail } from '@/app/progress/report/report-detail'
import { MusclesReadable, type TMuscle } from '@/shared/constants'
import { loadIssues } from '@/shared/load-issues'

type TMuscleDetailParams = { muscle: TMuscle }

export const MuscleDetailScreen = ({ route }: StaticScreenProps<TMuscleDetailParams>) => {
  const { t } = useTranslation()
  const { muscle } = route.params
  const { report, range, weekly, metric, sessions, periodSessions, exerciseData, summaries } = useProgress()
  const [filter, setFilter] = useState('')
  const summary = summaries.get(muscle)!
  const name = t(MusclesReadable.get(muscle) ?? '')
  const recorded = report.muscles.find((row) => row.muscle === muscle)
  return (
    <ReportDetail title={name}>
      {!weekly && recorded && (
        <>
          <MuscleMetricSelector />
          <MuscleTrendChart muscle={muscle} sessions={sessions} exerciseData={exerciseData} range={range} metric={metric} />
        </>
      )}
      <MuscleDetail
        muscle={muscle}
        name={name}
        summary={summary}
        weekly={weekly}
        volumeWarning={<LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { muscle, metric: 'volume' })} />}
      >
        {recorded && (
          <View>
            <LoadExposure item={recorded} />
            <LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { muscle, metric: 'exposure' })} />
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
