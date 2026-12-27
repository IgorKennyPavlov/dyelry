import { useTranslation } from 'react-i18next'
import { Alert, Text, View } from 'react-native'

import { ActionButton } from '@/components/action-button'
import type { TConfirmBackupImport } from '@/store/persistent-store/file-system'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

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

  const confirmClear = () => {
    Alert.alert(
      t('alert.cleanStorageConfirm.title'),
      t('alert.cleanStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (getActiveUsername(useUsersStore.getState()) === activeUser && activeUser) onClear()
          },
        },
      ],
      { cancelable: true },
    )
  }

  const importBackup = () => {
    const username = getActiveUsername(useUsersStore.getState())
    if (!username || username !== activeUser) return
    const profile = username

    return onImport(
      username,
      (filename) =>
        new Promise((resolve) => {
          Alert.alert(
            t('alert.importStorageConfirm.title'),
            t('alert.importStorageConfirm.text', { filename, collection: collectionLabel, profile }),
            [
              { text: t('action.cancel'), style: 'cancel', onPress: () => resolve(false) },
              { text: t('action.confirm'), style: 'default', onPress: () => resolve(true) },
            ],
            { cancelable: true, onDismiss: () => resolve(false) },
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
          if (activeUser && getActiveUsername(useUsersStore.getState()) === activeUser) return onExport()
        }}
      />
      <ActionButton rounded title={importLabel} tone="primary" onPress={importBackup} />
      <ActionButton rounded title={clearLabel} tone="destructive" onPress={confirmClear} />
    </View>
  )
}
