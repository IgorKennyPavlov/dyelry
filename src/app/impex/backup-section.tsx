import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { ActionButton } from '@/shared/components/action-button'
import { DeleteButton } from '@/shared/components/delete-button'
import { DestructiveDialog } from '@/shared/components/destructive-dialog'
import type { TConfirmBackupImport } from '@/store/file-system'
import { getActiveUsername, getActiveProfileId, useUsersStore } from '@/store/users-store'

interface IBackupSectionProps {
  activeUser: string | undefined
  collectionLabel: string
  clearLabel: string
  exportLabel: string
  importLabel: string
  withTopSpacing?: boolean
  onClear: () => void
  onExport: () => Promise<void>
  onImport: (username: string | undefined, confirm: TConfirmBackupImport) => Promise<void>
}

export const BackupSection = ({
  activeUser,
  collectionLabel,
  clearLabel,
  exportLabel,
  importLabel,
  withTopSpacing,
  onClear,
  onExport,
  onImport,
}: IBackupSectionProps) => {
  const { t } = useTranslation()

  const [replacement, setReplacement] = useState<string>()
  const pending = useRef<((confirmed: boolean) => void) | undefined>(undefined)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      pending.current?.(false)
      pending.current = undefined
    }
  }, [])

  const answer = (confirmed: boolean) => {
    const resolve = pending.current
    pending.current = undefined
    setReplacement(undefined)
    resolve?.(confirmed)
  }

  const importBackup = () => {
    const profile = getActiveProfileId(useUsersStore.getState())
    if (!profile || profile !== activeUser) return
    return onImport(
      profile,
      (filename) =>
        new Promise((resolve) => {
          if (!mounted.current || pending.current) return resolve(false)
          pending.current = resolve
          setReplacement(
            t('alert.importStorageConfirm.text', { filename, collection: collectionLabel, profile: getActiveUsername(useUsersStore.getState()) }),
          )
        }),
    )
  }

  return (
    <View className={withTopSpacing ? 'mt-6 gap-2' : 'gap-2'}>
      <Text accessibilityRole="header" className="text-lg font-bold text-content-primary">
        {collectionLabel}
      </Text>
      <ActionButton
        rounded
        title={exportLabel}
        tone="secondary"
        onPress={() => {
          if (activeUser && getActiveProfileId(useUsersStore.getState()) === activeUser) return onExport()
        }}
      />
      <ActionButton rounded title={importLabel} tone="secondary" onPress={importBackup} />
      <DeleteButton
        key={activeUser}
        rounded
        title={clearLabel}
        message={t('alert.cleanStorageConfirm.text')}
        onConfirm={() => {
          if (activeUser && getActiveProfileId(useUsersStore.getState()) === activeUser) onClear()
        }}
      />
      {replacement && (
        <DestructiveDialog
          title={t('alert.importStorageConfirm.title')}
          message={replacement}
          action={t('action.replace')}
          onCancel={() => answer(false)}
          onConfirm={() => answer(true)}
        />
      )}
    </View>
  )
}
