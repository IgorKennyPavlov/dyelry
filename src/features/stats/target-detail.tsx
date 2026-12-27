import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { duration, type TMetric } from './metric'
import { TargetEditor } from './target-editor'

import type { TMuscle } from '@/global/constants'
import { useKeyboardOverlap } from '@/global/hooks/use-keyboard-overlap'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

interface IDetailProps {
  muscle: TMuscle
  name: string
  metric: TMetric
  close: () => void
  switcher: ReactNode
  children: ReactNode
}

export const TargetDetail = ({ muscle, name, metric, close, switcher, children }: IDetailProps) => {
  const { t } = useTranslation()
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  const owner = useUsersStore(getActiveUsername)
  const targets = useUsersStore((state) => state.targets)
  const [editing, setEditing] = useState(false)
  const cancel = () => setEditing(false)
  const range = targets?.[muscle]?.[metric]
  const format = (n: number) => (metric === 'tension' ? duration(n) : String(n))
  const value = range && (range[0] === range[1] ? format(range[0]) : range.map(format).join(' - '))
  const unit =
    metric === 'volume' ? t('units.repVolume', { value: '' }).trim() : metric === 'tension' ? t('progress.duration', { value: '' }).trim() : ''
  const label = t('progress.target') + ' · ' + t('progress.' + metric)
  return (
    <Modal transparent onRequestClose={editing ? cancel : close}>
      <SafeAreaView ref={viewport} collapsable={false} onLayout={updateInset} className="flex-1 justify-center bg-black/50 p-3">
        <ScrollView
          style={{ marginBottom: editing ? overlap : 0 }}
          key={editing ? 'edit' : 'detail'}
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
              accessibilityLabel={t(editing ? 'action.cancel' : 'action.back')}
              className="min-h-[48px] min-w-[48px] justify-center"
              onPress={editing ? cancel : close}
            >
              <Text className="text-center text-2xl text-content-primary">×</Text>
            </Pressable>
          </View>
          {editing && owner && targets ? (
            <TargetEditor
              owner={owner}
              targets={targets}
              metric={metric}
              muscle={muscle}
              label={unit ? label + ' (' + unit + ')' : label}
              cancel={cancel}
            />
          ) : (
            <>
              {switcher}
              {targets ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setEditing(true)}
                  className="min-h-[52px] rounded-xl border border-outline-row p-3 active:opacity-70"
                >
                  <Text className="text-base font-semibold text-content-primary">{label}</Text>
                  <Text className="text-base text-content-primary">{value ? [value, unit].join(' ').trim() : t('progress.addTarget')}</Text>
                </Pressable>
              ) : (
                <Text className="text-action-danger">{t('progress.readFailed')}</Text>
              )}
              {children}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}
