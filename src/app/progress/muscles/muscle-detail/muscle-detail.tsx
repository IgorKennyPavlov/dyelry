import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MetricResult } from '../metric-result'
import type { IMuscleSummary } from '../muscle-summary'
import { compare } from '../target-comparison'
import { TargetEditor } from './target-editor/target-editor'

import { metrics, metricValue, targetValue, type TMetric } from '@/app/progress/report/metric'
import { ReportSection } from '@/app/progress/report/report-section'
import { ActionIcon } from '@/shared/components/action-icon'
import type { TMuscle } from '@/shared/constants'
import { useKeyboardOverlap } from '@/shared/hooks/use-keyboard-overlap'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

interface IDetailProps {
  muscle: TMuscle
  name: string
  summary: IMuscleSummary
  weekly: boolean
  volumeWarning: ReactNode
  children?: ReactNode
}

export const MuscleDetail = ({ muscle, name, summary, weekly, volumeWarning, children }: IDetailProps) => {
  const { t, i18n } = useTranslation()
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  const owner = useUsersStore(getActiveProfileId)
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
      <ReportSection title={t(weekly ? 'progress.workload' : 'trend.periodTotal')}>
        {metrics.map((metric) => {
          const range = targets?.[muscle]?.[metric]
          const goal = range && targetValue(range, metric, i18n.language, t)
          return (
            <View key={metric} className="gap-1 py-2">
              <MetricResult
                title={title(metric)}
                seconds
                work={summary.total}
                metric={metric}
                range={weekly ? range : undefined}
                result={weekly && range ? compare(summary.total, metric, range) : undefined}
              />
              {metric === 'volume' && volumeWarning}
              {metric === 'volume' && summary.total.volume.every((value) => value === null) && (
                <Text className="text-content-primary">{t('progress.repRequired')}</Text>
              )}
              {summary.weekly && (
                <Text className="text-content-primary">{t('progress.weekly', { value: metricValue(summary.weekly, metric, i18n.language, t) })}</Text>
              )}
              {targets && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={goal ? t('workout.edit', { title: label(metric) }) : t('progress.addTarget') + ' · ' + title(metric)}
                  accessibilityValue={goal ? { text: goal } : undefined}
                  className="min-h-[48px] flex-row items-center gap-2 rounded-xl bg-surface-menu pl-3 active:opacity-60"
                  onPress={() => setEditing(metric)}
                >
                  <Text className="flex-1 font-medium text-content-primary">
                    {goal ? t('progress.target') + ' · ' + goal : t('progress.addTarget')}
                  </Text>
                  <View className="w-[48px] items-center">
                    <ActionIcon name="edit" />
                  </View>
                </Pressable>
              )}
            </View>
          )
        })}
        {children}
      </ReportSection>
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
