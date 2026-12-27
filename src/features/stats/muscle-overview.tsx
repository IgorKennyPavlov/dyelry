import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Keyboard, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { metrics, metricValue, muscleRows } from './metric'
import type { TMetric } from './metric'
import { MuscleMap } from './muscle-map'
import type { IMuscleSummary } from './muscle-summary'
import { ReportSearch } from './report-search'
import { useReportKeyboard } from './use-report-keyboard'

import { MusclesReadable, type TMuscle } from '@/global/constants'

interface IOverviewProps {
  showMap: boolean
  summaries: Map<TMuscle, IMuscleSummary>
  selector: ReactNode
  reports: ReactNode
  empty: boolean
}

export const MuscleOverview = ({ showMap, summaries, selector, reports, empty }: IOverviewProps) => {
  const { t, i18n } = useTranslation()
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<ReturnType<typeof muscleRows>[number]>()
  const [metric, setMetric] = useState<TMetric>('sets')
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState<TMuscle>()
  const name = (id: TMuscle) => t(MusclesReadable.get(id) ?? '')
  const rows = muscleRows(summaries, name, query, i18n.language)
  const selected = selection && summaries.get(selection)
  const open = (id: TMuscle) => {
    Keyboard.dismiss()
    setSelection(id)
  }
  const close = () => setSelection(undefined)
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
            {reports}
            {showMap && <MuscleMap selection={selection} open={open} />}
            {empty && <Text className="text-content-primary">{t('progress.empty')}</Text>}
            <ReportSearch label={t('progress.search') + ' - ' + t('progress.groups')} value={query} onChange={setQuery} />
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
            <Text className="text-base text-content-primary">{metricValue(item.summary.total, metric, i18n.language, t)}</Text>
          </Pressable>
        )}
      />
      {selection && selected && (
        <Modal transparent onRequestClose={close}>
          <SafeAreaView className="flex-1 justify-center bg-black/50 p-3">
            <ScrollView accessibilityViewIsModal className="grow-0 rounded-[14px] bg-surface-app" contentContainerClassName="gap-3 p-3">
              <View className="flex-row items-center gap-2">
                <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-content-primary">
                  {name(selection)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('action.back')}
                  className="min-h-[48px] min-w-[48px] justify-center"
                  onPress={close}
                >
                  <Text className="text-center text-2xl text-content-primary">×</Text>
                </Pressable>
              </View>
              {switcher}
              {showMap && <MuscleMap selection={selection} />}
              {metrics.map((key) => (
                <View key={key} className={`gap-1 rounded-xl p-2 ${metric === key ? 'bg-surface-menu' : ''}`}>
                  <Text className="text-base font-semibold text-content-primary">
                    {t(key === 'tension' ? 'list.stats.tension' : 'progress.' + key)}
                  </Text>
                  <Text className="text-lg text-content-primary">{metricValue(selected.total, key, i18n.language, t)}</Text>
                  {selected.weekly && (
                    <Text className="text-content-primary">
                      {t('progress.weekly', { value: metricValue(selected.weekly, key, i18n.language, t) })}
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </View>
  )
}
