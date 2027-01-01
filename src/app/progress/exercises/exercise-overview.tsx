import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Text, View, FlatList, Pressable } from 'react-native'

import { useProgress } from '../progress-provider'
import { rank, type TSort } from '../report/rank-results'
import { ReportSort } from '../report/report-sort'
import { useReportKeyboard } from '../report/use-report-keyboard'
import type { IMovement } from '../report/workload'
import { useProgressNavigation } from '../use-progress-navigation'

import { ShareButton } from '@/app/progress/sharing/share-button'
import { movementsReport } from '@/app/progress/sharing/workload'
import { ActionIcon } from '@/shared/components/action-icon'
import { SearchField } from '@/shared/components/search-field'

interface IExerciseOverviewProps {
  header: ReactNode
}

export const ExerciseOverview = ({ header }: IExerciseOverviewProps) => {
  const source = useProgress()
  const { report } = source
  const navigation = useProgressNavigation()
  const { t, i18n } = useTranslation()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<IMovement>(!!header)
  const [mode, setMode] = useState<'exercises' | 'missing'>('exercises')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<TSort>('most')
  const [selection, setSelection] = useState<string>()
  const missing = report.count - report.covered
  const selected = report.movements.find((row) => row.id === selection)
  useEffect(() => {
    if (mode === 'missing' && selected?.shares.size) {
      setSelection(undefined)
      if (!missing) setMode('exercises')
    }
  }, [mode, selected, missing])
  const rows = report.movements.filter((item) => mode !== 'missing' || !item.shares.size)
  const visible = rank(rows, query, sort, i18n.language)
  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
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
                className={`flex-row items-center gap-2 min-h-[48px] justify-center rounded-[14px] p-2 ${mode === 'missing' ? 'bg-action-primary' : 'bg-surface-menu'}`}
                onPress={() => {
                  setMode(mode === 'missing' ? 'exercises' : 'missing')
                  setSelection(undefined)
                  setQuery('')
                }}
              >
                <ActionIcon name="filter" size={21} className={mode === 'missing' ? '!text-action-ink' : '!text-content-primary'} />
                <Text className={`shrink text-center font-semibold ${mode === 'missing' ? 'text-action-ink' : 'text-content-primary'}`}>
                  {t('progress.missing')}
                </Text>
              </Pressable>
            )}
            <ShareButton select={() => movementsReport(source, visible, t)} />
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
                  navigation.push('ExerciseDetail', { exerciseTitle: row.id, fromMissing: mode === 'missing' })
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
  )
}
