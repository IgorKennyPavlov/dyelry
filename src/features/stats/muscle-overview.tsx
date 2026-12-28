import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Keyboard, Pressable, Text, View } from 'react-native'

import { Breakdown } from './breakdown'
import { compare, legend } from './comparison'
import { metrics, metricValue, muscleRows } from './metric'
import type { TMetric } from './metric'
import { MetricResult } from './metric-result'
import { MuscleChart } from './muscle-chart'
import { MuscleMap } from './muscle-map'
import type { IMuscleSummary } from './muscle-summary'
import { selectSessions } from './period'
import type { IRange } from './period'
import type { TSort } from './report'
import { ReportDetail } from './report-detail'
import { ReportSearch } from './report-search'
import { ReportSort } from './report-sort'
import { StatusLabel } from './status-label'
import { TargetDetail } from './target-detail'
import { useReportKeyboard } from './use-report-keyboard'
import type { getReport } from './weekly-stats'

import { LoadWarning } from '@/components/load-warning'
import { MusclesReadable, type TMuscle } from '@/global/constants'
import { loadIssues } from '@/global/load-issues'
import type { ISessionProps, IExerciseDataProps } from '@/global/types'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

interface IOverviewProps {
  showMap: boolean
  range?: IRange
  sessions: ISessionProps[]
  exerciseData: Record<string, IExerciseDataProps>
  summaries: Map<TMuscle, IMuscleSummary>
  selector: ReactNode
  report: ReturnType<typeof getReport>
  periodControl: ReactNode
  detail: boolean
  onDetail: (open: boolean) => void
}

export const MuscleOverview = ({
  range,
  sessions,
  exerciseData,
  showMap,
  summaries,
  selector,
  report,
  periodControl,
  detail,
  onDetail,
}: IOverviewProps) => {
  const { t, i18n } = useTranslation()
  const owner = useUsersStore(getActiveUsername)
  const [metric, setMetric] = useState<TMetric>('sets')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [selection, setSelection] = useState<TMuscle>()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<ReturnType<typeof muscleRows>[number]>(
    !!selector && !detail,
  )
  const name = (id: TMuscle) => t(MusclesReadable.get(id) ?? '')
  const targets = useUsersStore((state) => state.targets)
  const results =
    showMap && targets ? new Map(Array.from(summaries, ([id, summary]) => [id, compare(summary.total, metric, targets[id]?.[metric])])) : undefined
  const [sort, setSort] = useState<TSort>('most')
  const rows = muscleRows(summaries, name, query, i18n.language, sort)
  const periodSessions = selectSessions(sessions, range)
  const selected = selection && summaries.get(selection)
  const open = (id: TMuscle) => {
    Keyboard.dismiss()
    setFilter('')
    onDetail(true)
    setSelection(id)
  }
  const close = () => onDetail(false)
  const recorded = report.muscles.find((row) => row.muscle === selection)
  const switcher = (
    <View className="flex-row gap-1">
      {metrics.map((key) => {
        const chosen = key === metric
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen }}
            accessibilityLabel={key === 'tension' ? t('list.stats.tension') : t('progress.' + key)}
            onPress={() => setMetric(key)}
            className={`flex-1 min-h-[48px] justify-center rounded-[14px] px-1 py-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
          >
            <Text className={`text-center font-semibold ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + key)}</Text>
          </Pressable>
        )
      })}
    </View>
  )
  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
      <View
        collapsable={false}
        className="flex-1"
        importantForAccessibility={detail ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={detail}
      >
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
              {selector}
              {switcher}
              {metric === 'volume' && <LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { metric: 'volume' })} />}
              {showMap && <MuscleMap results={results ?? new Map()} selection={selection} open={open} />}
              {results && (
                <View className="flex-row flex-wrap justify-center gap-x-3 gap-y-1">
                  {legend.map((status) => (
                    <StatusLabel key={status} status={status} />
                  ))}
                </View>
              )}
              {!report.count && <Text className="text-content-primary">{t('progress.empty')}</Text>}
              <ReportSearch label={t('progress.search') + ' - ' + t('progress.groups')} value={query} onChange={setQuery} />
              <ReportSort sort={sort} setSort={setSort} />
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
              <MetricResult
                work={item.summary.total}
                metric={metric}
                range={results && targets?.[item.id]?.[metric]}
                result={results?.get(item.id)}
              />
            </Pressable>
          )}
        />
      </View>
      {detail && selection && selected && (
        <ReportDetail name={name(selection)} close={close}>
          <TargetDetail key={owner} muscle={selection} name={name(selection)} metric={metric} header={periodControl} switcher={switcher}>
            {showMap ? (
              <MuscleMap results={results ?? new Map()} selection={selection} />
            ) : (
              <MuscleChart muscle={selection} sessions={sessions} exerciseData={exerciseData} range={range} metric={metric} />
            )}
            {!showMap && <Text className="font-semibold text-content-primary">{t('trend.periodTotal')}</Text>}
            {metrics.map((key) => (
              <View key={key} className={`gap-1 rounded-xl p-2 ${metric === key ? 'bg-surface-menu' : ''}`}>
                <Text className="text-base font-semibold text-content-primary">
                  {t(key === 'tension' ? 'list.stats.tension' : 'progress.' + key)}
                </Text>
                <MetricResult
                  seconds
                  work={selected.total}
                  metric={key}
                  range={results && targets?.[selection]?.[key]}
                  result={results && compare(selected.total, key, targets?.[selection]?.[key])}
                />
                {key === 'volume' && (
                  <LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { muscle: selection, metric: 'volume' })} />
                )}
                {key === 'volume' && selected.total.volume.every((value) => value === null) && (
                  <Text className="text-content-primary">{t('progress.repRequired')}</Text>
                )}
                {selected.weekly && (
                  <Text className="text-content-primary">{t('progress.weekly', { value: metricValue(selected.weekly, key, i18n.language, t) })}</Text>
                )}
              </View>
            ))}
            {recorded ? (
              <>
                <LoadWarning progress issues={loadIssues(periodSessions, exerciseData, { muscle: selection, metric: 'exposure' })} />
                <Breakdown selected={recorded} movements={report.movements} query={filter} onChange={setFilter} />
              </>
            ) : (
              <Text className="text-content-primary">{t('progress.empty')}</Text>
            )}
          </TargetDetail>
        </ReportDetail>
      )}
    </View>
  )
}
