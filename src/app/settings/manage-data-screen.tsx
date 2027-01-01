import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { attempt } from '@/shared/attempt'
import { ActionIcon } from '@/shared/components/action-icon'
import { DestructiveDialog } from '@/shared/components/destructive-dialog'
import { PROFILE_STORES, type TProfileStore } from '@/store/keys'
import { clearCollection, currentEntries } from '@/store/restore'
import { getActiveProfileId, getActiveUsername, useUsersStore } from '@/store/users-store'

interface IClearRequest {
  id: string
  key: TProfileStore
}

export const ManageDataScreen = () => {
  const { t } = useTranslation()
  const { bottom } = useSafeAreaInsets()
  const id = useUsersStore(getActiveProfileId)
  const name = useUsersStore(getActiveUsername)
  const [request, setRequest] = useState<IClearRequest>()
  if (!id) return null
  const entries = currentEntries(id)
  const confirm = () => {
    setRequest(undefined)
    if (!request || request.id !== id) return
    const result = attempt(() => clearCollection(request.id, request.key))
    if (!result.ok) Alert.alert(t('backup.clearFailed'), String(result.error))
  }
  return (
    <ScrollView contentContainerClassName="gap-3 px-4 pt-4" contentContainerStyle={{ paddingBottom: bottom + 16 }}>
      <Text className="text-xl font-bold text-content-primary">{name}</Text>
      {PROFILE_STORES.map((key) => {
        const entry = entries[key]
        const label = t('backup.' + key)
        const empty = entry?.status === 'valid' && entry.count === 0
        return (
          <View key={key} className="min-h-[64px] flex-row items-center gap-2 rounded-[14px] bg-surface-menu pl-4 pr-1 py-2">
            <View className="flex-1 gap-1">
              <Text className="text-lg font-semibold text-content-primary">{label}</Text>
              {key === 'preferences' && <Text className="text-base text-content-primary">{t('backup.targets')}</Text>}
            </View>
            <Text className="max-w-[38%] text-base text-content-primary">{entry?.status === 'valid' ? entry.count : t('backup.unreadable')}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('backup.clear', { label })}
              disabled={empty}
              onPress={() => setRequest({ id, key })}
              className="w-[52px] min-h-[52px] items-center justify-center active:opacity-70"
            >
              <ActionIcon name="trash-outline" size={24} className={empty ? '!text-action-unavailable' : '!text-action-danger'} />
            </Pressable>
          </View>
        )
      })}
      {request?.id === id && (
        <DestructiveDialog
          icon="trash-outline"
          title={t('backup.clear', { label: t('backup.' + request.key) })}
          message={t('backup.clearConfirm', { name, label: t('backup.' + request.key) })}
          action={t('action.delete')}
          onCancel={() => setRequest(undefined)}
          onConfirm={confirm}
        />
      )}
    </ScrollView>
  )
}
