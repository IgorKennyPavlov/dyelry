import { useTranslation } from 'react-i18next'
import { Alert, Button, View } from 'react-native'

import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

interface IBackupSectionProps {
  activeUser: string | undefined
  clearLabel: string
  exportLabel: string
  importLabel: string
  withTopSpacing?: boolean
  onClear: () => void
  onExport: () => Promise<void>
  onImport: () => Promise<void>
}

export const BackupSection = ({
  activeUser,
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

  const confirmImport = () => {
    Alert.alert(
      t('alert.importStorageConfirm.title'),
      t('alert.importStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        { text: t('action.confirm'), style: 'default', onPress: onImport },
      ],
      { cancelable: true },
    )
  }

  return (
    <>
      <View className={withTopSpacing ? 'w-full h-10 mt-10' : 'w-full h-10'}>
        <Button title={clearLabel} color="red" onPress={confirmClear} />
      </View>
      <View className="w-full h-10">
        <Button title={exportLabel} color="orange" onPress={onExport} />
      </View>
      <View className="w-full h-10">
        <Button title={importLabel} color="green" onPress={confirmImport} />
      </View>
    </>
  )
}
