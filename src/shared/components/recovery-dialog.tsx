import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Modal, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ActionButton } from './action-button'

import { attemptAsync } from '@/shared/attempt'
import { shareOriginal, type TFailure } from '@/store/recovery'
import { getActiveUsername, useUsersStore } from '@/store/users-store'

interface IRecoveryDialogProps {
  issues: TFailure[]
  onCancel: () => void
  onRetry: () => void
}

export const RecoveryDialog = ({ issues, onCancel, onRetry }: IRecoveryDialogProps) => {
  const { t } = useTranslation()
  const name = useUsersStore(getActiveUsername)
  const id = useUsersStore((state) => state.activeId)
  const [sharing, setSharing] = useState(false)
  const visible = issues.filter((issue) => issue.id === id)
  if (!visible.length) return null
  const save = async (issue: TFailure) => {
    if (issue.status !== 'available' || sharing) return
    setSharing(true)
    const result = await attemptAsync(() => shareOriginal(issue))
    setSharing(false)
    if (!result.ok) Alert.alert(t('recovery.failed'), t('recovery.retryHelp'))
  }
  return (
    <Modal transparent onRequestClose={onCancel}>
      <SafeAreaView className="flex-1 justify-center items-center p-4 bg-black/60">
        <View accessibilityViewIsModal className="w-full max-w-[440px] max-h-full rounded-2xl bg-surface-menu">
          <ScrollView contentContainerClassName="gap-3 p-5" bounces={false}>
            <Text accessibilityRole="header" className="text-xl font-bold text-content-primary">
              {t('recovery.title', { name })}
            </Text>
            <Text className="text-base text-content-primary">{t('recovery.help')}</Text>
            {visible.map((issue) => {
              const label = t('backup.' + issue.collection)
              return (
                <View key={issue.collection} className="gap-2 border-t border-outline-separator pt-3">
                  <Text className="text-lg font-semibold text-content-primary">{label}</Text>
                  {issue.status === 'available' ? (
                    <>
                      {issue.previous && <Text className="text-base text-content-primary">{t('recovery.previous')}</Text>}
                      <ActionButton
                        rounded
                        disabled={sharing}
                        title={t('recovery.save')}
                        accessibilityLabel={t('recovery.save') + ', ' + label}
                        icon="share-outline"
                        onPress={() => save(issue)}
                      />
                    </>
                  ) : (
                    <Text className="text-base text-action-danger">{t('recovery.missing')}</Text>
                  )}
                </View>
              )
            })}
            <View className="flex-row gap-2">
              <ActionButton fillRow rounded tone="secondary" disabled={sharing} icon="close" title={t('action.cancel')} onPress={onCancel} />
              <ActionButton fillRow rounded tone="secondary" disabled={sharing} icon="refresh-outline" title={t('action.retry')} onPress={onRetry} />
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  )
}
