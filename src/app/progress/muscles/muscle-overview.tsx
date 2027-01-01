import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Keyboard, Pressable, Text, View } from 'react-native'

import { MetricResult } from './metric-result'
import { MuscleMetricSelector } from './muscle-metric-selector'
import { MuscleMap } from '../muscle-map/muscle-map'
import { useProgress } from '../progress-provider'
import { muscleRows } from '../report/metric'
import type { TSort } from '../report/rank-results'
import { ReportSort } from '../report/report-sort'
import { useReportKeyboard } from '../report/use-report-keyboard'
import { useProgressNavigation } from '../use-progress-navigation'

import { LoadWarning } from '@/app/components/load-warning'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { musclesReport } from '@/app/progress/sharing/workload'
import { SearchField } from '@/shared/components/search-field'
import { MusclesReadable, type TMuscle } from '@/shared/constants'
import { loadIssues } from '@/shared/load-issues'

interface IMuscleOverviewProps {
  header: ReactNode
}

export const MuscleOverview = ({ header }: IMuscleOverviewProps) => {
  const { t, i18n } = useTranslation()
  const source = useProgress()
  const navigation = useProgressNavigation()
  const { summaries, metric, report, periodSessions, exerciseData } = source
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState<TMuscle>()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<ReturnType<typeof muscleRows>[number]>(!!header)
  const name = (id: TMuscle) => t(MusclesReadable.get(id) ?? '')
  const [sort, setSort] = useState<TSort>('most')
  const rows = muscleRows(summaries, name, query, i18n.language, sort)
  const open = (muscle: TMuscle) => {
    Keyboard.dismiss()
    setSelection(muscle)
    navigation.push('MuscleDetail', { muscle })
  }
  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
      <FlatList
        ref={list}
        style={{ marginBottom: overlap }}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.y
        }}
        scrollEventThrottle={16}
        onFocus={revealField}
        onLayout={revealField}
        className="flex-1 px-3"
        contentContainerClassName="py-3"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View className="gap-2 mb-2">
            {header}
            <MuscleMetricSelector />
            {(metric === 'volume' || metric === 'exposure') && <LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { metric })} />}
            <MuscleMap
              results={new Map(rows.map(({ id, summary }) => [id, summary.total[metric]]))}
              metric={metric}
              selection={selection}
              open={open}
            />
            {!report.count && <Text className="text-content-primary">{t('progress.empty')}</Text>}
            <ShareButton select={() => musclesReport(source, metric, rows, t)} />
            <SearchField
              placeholder={t('progress.search')}
              label={t('progress.search') + ' - ' + t('progress.groups')}
              value={query}
              onChange={setQuery}
              action={<ReportSort sort={sort} setSort={setSort} />}
            />
          </View>
        }
        data={rows}
        keyExtractor={(row) => row.id}
        ListEmptyComponent={<Text className="py-6 text-center text-lg text-content-primary">{t('progress.none')}</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            className="min-h-[52px] flex-row flex-wrap items-center justify-between gap-2 border-b border-outline-row py-2 active:opacity-70"
            accessibilityState={{ selected: item.id === selection }}
            onPress={() => open(item.id)}
          >
            <Text className="shrink text-base font-semibold text-content-primary">{item.name}</Text>
            <MetricResult work={item.summary.total} metric={metric} />
          </Pressable>
        )}
      />
    </View>
  )
}
