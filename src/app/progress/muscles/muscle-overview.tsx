import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Keyboard, Pressable, Text, View } from 'react-native'

import { MetricResult } from './metric-result'
import { MuscleMap } from './muscle-map/muscle-map'
import { MuscleMetricSelector } from './muscle-metric-selector'
import { StatusLabel } from './status-label'
import { compare, legend } from './target-comparison'
import { useProgress } from '../progress-provider'
import { muscleRows } from '../report/metric'
import type { TSort } from '../report/rank-results'
import { ReportSort } from '../report/report-sort'
import { useReportKeyboard } from '../report/use-report-keyboard'
import { useProgressNavigation } from '../use-progress-navigation'

import { LoadWarning } from '@/app/components/load-warning'
import { SearchField } from '@/shared/components/search-field'
import { MusclesReadable, type TMuscle } from '@/shared/constants'
import { loadIssues } from '@/shared/load-issues'
import { useUsersStore } from '@/store/users-store'

interface IMuscleOverviewProps {
  header: ReactNode
}

export const MuscleOverview = ({ header }: IMuscleOverviewProps) => {
  const { t, i18n } = useTranslation()
  const navigation = useProgressNavigation()
  const { weekly, summaries, metric, report, periodSessions, exerciseData } = useProgress()
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState<TMuscle>()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<ReturnType<typeof muscleRows>[number]>(!!header)
  const name = (id: TMuscle) => t(MusclesReadable.get(id) ?? '')
  const targets = useUsersStore((state) => state.targets)
  const results =
    weekly && targets ? new Map(Array.from(summaries, ([id, summary]) => [id, compare(summary.total, metric, targets[id]?.[metric])])) : undefined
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
            {metric === 'volume' && <LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { metric: 'volume' })} />}
            {weekly && <MuscleMap results={results ?? new Map()} selection={selection} open={open} />}
            {results && (
              <View className="flex-row flex-wrap justify-center gap-x-3 gap-y-1">
                {legend.map((status) => (
                  <StatusLabel key={status} status={status} />
                ))}
              </View>
            )}
            {!report.count && <Text className="text-content-primary">{t('progress.empty')}</Text>}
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
            <MetricResult work={item.summary.total} metric={metric} range={results && targets?.[item.id]?.[metric]} result={results?.get(item.id)} />
          </Pressable>
        )}
      />
    </View>
  )
}
