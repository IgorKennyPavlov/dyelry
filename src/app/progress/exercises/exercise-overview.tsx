import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Text, View, FlatList, Pressable } from 'react-native'

import { Breakdown } from '../report/breakdown'
import { ExerciseTrendChart } from './exercise-trend-chart/exercise-trend-chart'
import type { IRange } from '../period/period'
import { rank } from '../report/rank-results'
import type { TSort } from '../report/rank-results'
import { ReportDetail } from '../report/report-detail'
import { ReportSort } from '../report/report-sort'
import { useReportKeyboard } from '../report/use-report-keyboard'
import type { IMovement, getReport } from '../report/workload'

import { SearchField } from '@/shared/components/search-field'
import type { ISessionProps, IExerciseDataProps } from '@/shared/types'

interface IExerciseOverviewProps {
  sessions: ISessionProps[]
  range?: IRange
  exerciseData: Record<string, IExerciseDataProps>
  report: ReturnType<typeof getReport>
  header: ReactNode
  periodControl: ReactNode
  detail: boolean
  onDetail: (open: boolean) => void
}

export const ExerciseOverview = ({ sessions, range, exerciseData, report, header, periodControl, detail, onDetail }: IExerciseOverviewProps) => {
  const { t, i18n } = useTranslation()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<IMovement>(!!header && !detail)
  const [mode, setMode] = useState<'exercises' | 'missing'>('exercises')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<TSort>('most')
  const [selection, setSelection] = useState<string>()
  const [filter, setFilter] = useState('')
  const missing = report.count - report.covered
  const selected = report.movements.find((row) => row.id === selection)
  useEffect(() => {
    if (mode === 'missing' && selected?.shares.size) {
      onDetail(false)
      setSelection(undefined)
      if (!missing) setMode('exercises')
    }
  }, [mode, selected, missing, onDetail])
  const rows = report.movements.filter((item) => mode !== 'missing' || !item.shares.size)
  const visible = rank(rows, query, sort, i18n.language)
  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
      <View
        collapsable={false}
        className="flex-1"
        importantForAccessibility={detail ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={detail}
      >
        <FlatList<IMovement>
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
            <View className="gap-2 mb-3">
              {header}
              {!!report.count && (
                <>
                  <Text className="text-content-primary">
                    {t('progress.sessions')} · {report.sessions} · {t('list.stats.setCount', { count: report.count })}
                  </Text>
                  <Text className="text-content-primary">{t('progress.coverage', { covered: report.covered, total: report.count })}</Text>
                </>
              )}
              {(!!missing || mode === 'missing') && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: mode === 'missing' }}
                  className={`min-h-[48px] justify-center rounded-[14px] p-2 ${mode === 'missing' ? 'bg-action-primary' : 'bg-surface-menu'}`}
                  onPress={() => {
                    setMode(mode === 'missing' ? 'exercises' : 'missing')
                    setSelection(undefined)
                    setQuery('')
                  }}
                >
                  <Text className={`text-center font-semibold ${mode === 'missing' ? 'text-action-ink' : 'text-content-primary'}`}>
                    {t('progress.missing')}
                  </Text>
                </Pressable>
              )}
              <SearchField
                placeholder={t('progress.search')}
                label={t('progress.search') + ' - ' + t('progress.' + mode)}
                value={query}
                onChange={setQuery}
                action={<ReportSort sort={sort} setSort={setSort} />}
              />
            </View>
          }
          data={visible}
          keyExtractor={(row) => mode + ':' + row.id}
          ListEmptyComponent={
            <Text className="py-6 text-center text-lg text-content-primary">
              {t(!report.count ? 'progress.empty' : !rows.length ? 'progress.noMissing' : 'progress.none')}
            </Text>
          }
          renderItem={({ item: row }) => {
            const chosen = row.id === selection
            return (
              <View className="mb-2 rounded-[14px] border border-outline-row px-3">
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: chosen }}
                  className="min-h-[60px] justify-center py-3 active:opacity-70"
                  onPress={() => {
                    Keyboard.dismiss()
                    setSelection(row.id)
                    onDetail(true)
                    setFilter('')
                  }}
                >
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <Text className="shrink text-lg font-bold text-content-primary">{row.name}</Text>
                    <Text className="text-base text-content-primary">
                      {t('list.stats.setCount', { count: row.sets })} · {t('progress.sessions')} · {row.sessions.size}
                    </Text>
                  </View>
                </Pressable>
              </View>
            )
          }}
        />
      </View>
      {detail && selection !== undefined && (
        <ReportDetail name={selection} close={() => onDetail(false)}>
          {periodControl}
          {selected ? (
            <>
              <Text className="text-content-primary">
                {t('progress.sessions')} · {selected.sessions.size} · {t('list.stats.setCount', { count: selected.sets })}
              </Text>
              <ExerciseTrendChart
                key={selection}
                title={selection}
                sessions={sessions}
                range={range}
                exerciseData={exerciseData}
                mode={Object.hasOwn(exerciseData, selection) ? exerciseData[selection].trackingMode : undefined}
              />
              <Breakdown selected={selected} movements={report.movements} query={filter} onChange={setFilter} />
            </>
          ) : (
            <Text className="text-content-primary">{t('progress.empty')}</Text>
          )}
        </ReportDetail>
      )}
    </View>
  )
}
