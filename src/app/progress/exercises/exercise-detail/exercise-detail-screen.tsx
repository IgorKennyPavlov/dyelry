import { useFocusEffect, useNavigation, type StaticScreenProps } from '@react-navigation/native'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { ExerciseTrendChart } from './exercise-trend-chart/exercise-trend-chart'

import { useProgress } from '@/app/progress/progress-provider'
import { Breakdown } from '@/app/progress/report/breakdown'
import { matches } from '@/app/progress/report/rank-results'
import { ReportDetail } from '@/app/progress/report/report-detail'
import { configuration } from '@/shared/movements'

type TExerciseDetailParams = { exerciseTitle: string; fromMissing: boolean }

export const ExerciseDetailScreen = ({ route }: StaticScreenProps<TExerciseDetailParams>) => {
  const { t } = useTranslation()
  const { exerciseTitle, fromMissing } = route.params
  const { sessions, range, exerciseData, report } = useProgress()
  const [filter, setFilter] = useState('')
  const selected = report.movements.find((row) => row.id === exerciseTitle)
  const filtered = useMemo(() => {
    if (!filter.trim() || !selected) return sessions
    const ids = new Set(
      Array.from(selected.sessions.values())
        .filter((row) => matches(row.name, filter))
        .map((row) => row.id),
    )
    return sessions.filter((s) => ids.has(s.id))
  }, [filter, selected, sessions])
  const resolved = fromMissing && !!selected?.shares.size
  const navigation = useNavigation()
  // A saved assignment removes this row from the missing list. Wait for the editor to close first.
  useFocusEffect(
    useCallback(() => {
      if (resolved) navigation.goBack()
    }, [navigation, resolved]),
  )
  return (
    <ReportDetail title={exerciseTitle}>
      {selected ? (
        <>
          <Text className="text-content-primary">
            {t('progress.sessions')} · {selected.sessions.size} · {t('list.stats.setCount', { count: selected.sets })}
          </Text>
          <ExerciseTrendChart
            title={exerciseTitle}
            sessions={filtered}
            range={range}
            exerciseData={exerciseData}
            mode={configuration(exerciseData, exerciseTitle)?.trackingMode}
          />
          <Breakdown selected={selected} movements={report.movements} query={filter} onChange={setFilter} />
        </>
      ) : (
        <Text className="text-content-primary">{t('progress.empty')}</Text>
      )}
    </ReportDetail>
  )
}
