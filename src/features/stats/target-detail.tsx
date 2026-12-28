import MCI from '@expo/vector-icons/MaterialCommunityIcons'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { compare } from './comparison'
import { metrics, metricValue, targetValue, type TMetric } from './metric'
import { MetricResult } from './metric-result'
import type { IMuscleSummary } from './muscle-summary'
import { TargetEditor } from './target-editor'

import type { TMuscle } from '@/global/constants'
import { useKeyboardOverlap } from '@/global/hooks/use-keyboard-overlap'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

interface IDetailProps {
  muscle: TMuscle
  name: string
  summary: IMuscleSummary
  weekly: boolean
  volumeWarning: ReactNode
}

export const TargetDetail = ({ muscle, name, summary, weekly, volumeWarning }: IDetailProps) => {
  const { t, i18n } = useTranslation()
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  const owner = useUsersStore(getActiveUsername)
  const targets = useUsersStore((state) => state.targets)
  const [editing, setEditing] = useState<TMetric>()
  const cancel = () => setEditing(undefined)
  const title = (metric: TMetric) => t(metric === 'tension' ? 'list.stats.tension' : 'progress.' + metric)
  const label = (metric: TMetric) => t('progress.target') + ' · ' + title(metric)
  const unit =
    editing === 'volume' ? t('units.repVolume', { value: '' }).trim() : editing === 'tension' ? t('progress.duration', { value: '' }).trim() : ''
  return (
    <>
      {!targets && <Text className="text-action-danger">{t('progress.readFailed')}</Text>}
      {metrics.map((metric) => {
        const range = targets?.[muscle]?.[metric]
        return (
          <View key={metric} className="gap-1 rounded-xl border border-outline-row p-2">
            <View className="flex-row items-center gap-2">
              <MetricResult
                title={title(metric)}
                target={range && targetValue(range, metric, i18n.language, t)}
                seconds
                work={summary.total}
                metric={metric}
                range={weekly ? range : undefined}
                result={weekly && targets ? compare(summary.total, metric, range) : undefined}
              />
              {targets && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={range ? t('workout.edit', { title: label(metric) }) : t('progress.addTarget') + ' · ' + title(metric)}
                  className="w-[48px] min-h-[48px] justify-center items-center active:opacity-60"
                  onPress={() => setEditing(metric)}
                >
                  <MCI name="pencil-circle-outline" size={32} className="!text-icon-affordance" accessible={false} />
                </Pressable>
              )}
            </View>
            {metric === 'volume' && volumeWarning}
            {metric === 'volume' && summary.total.volume.every((value) => value === null) && (
              <Text className="text-content-primary">{t('progress.repRequired')}</Text>
            )}
            {summary.weekly && (
              <Text className="text-content-primary">{t('progress.weekly', { value: metricValue(summary.weekly, metric, i18n.language, t) })}</Text>
            )}
          </View>
        )
      })}
      {editing && (
        <Modal transparent onRequestClose={cancel}>
          <SafeAreaView ref={viewport} collapsable={false} onLayout={updateInset} className="flex-1 justify-center bg-black/50 p-3">
            <ScrollView
              style={{ marginBottom: overlap }}
              keyboardShouldPersistTaps="handled"
              accessibilityViewIsModal
              className="grow-0 rounded-[14px] bg-surface-app"
              contentContainerClassName="gap-3 p-3"
            >
              <View className="flex-row items-center gap-2">
                <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-content-primary">
                  {name}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('action.cancel')}
                  className="min-h-[48px] min-w-[48px] justify-center"
                  onPress={cancel}
                >
                  <Text className="text-center text-2xl text-content-primary">×</Text>
                </Pressable>
              </View>
              {owner && targets ? (
                <TargetEditor
                  owner={owner}
                  targets={targets}
                  metric={editing}
                  muscle={muscle}
                  label={unit ? label(editing) + ' (' + unit + ')' : label(editing)}
                  cancel={cancel}
                />
              ) : null}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </>
  )
}
