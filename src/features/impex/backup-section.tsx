import { useTranslation } from 'react-i18next'
import { Alert, Button, View } from 'react-native'

import { lightColors } from '@/global/styles/light-colors'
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
            if (getActiveUsername(useUsersStore.getState()) === activeUser) onClear()
          },
        },
      ],
      { cancelable: true },
    )
  }

  const importBackup = () => {
    const username = getActiveUsername(useUsersStore.getState())
    const profile = username ?? t('alert.importStorageConfirm.defaultProfile')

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
    <>
      <View className={withTopSpacing ? 'w-full h-10 mt-10' : 'w-full h-10'}>
        <Button title={clearLabel} color={lightColors.action.destructive} onPress={confirmClear} />
      </View>
      <View className="w-full h-10">
        <Button title={exportLabel} color={lightColors.action.secondary} onPress={onExport} />
      </View>
      <View className="w-full h-10">
        <Button title={importLabel} color={lightColors.action.positive} onPress={importBackup} />
      </View>
    </>
  )
}
