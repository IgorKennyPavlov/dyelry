import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Button, Alert } from 'react-native'

import { useExerciseDataStore } from '../store/persistent-store/exercise-data-store'
import { useSessionsStore } from '../store/persistent-store/sessions-store'
import { useTemplatesStore } from '../store/persistent-store/templates-store'
import { getActiveUsername, useUsersStore } from '../store/persistent-store/users-store'

// TODO copy-pasted code. Refactoring is needed.
export const Impex = () => {
  const { t } = useTranslation()
  const activeUser = useUsersStore(getActiveUsername)

  const { clearSessions } = useSessionsStore()
  const { clearSessions: clearTemplates } = useTemplatesStore()
  const { clearExerciseData } = useExerciseDataStore()

  const tryToClearSessions = useCallback(() => {
    Alert.alert(
      t('alert.cleanStorageConfirm.title'),
      t('alert.cleanStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (getActiveUsername(useUsersStore.getState()) === activeUser) clearSessions()
          },
        },
      ],
      { cancelable: true },
    )
  }, [activeUser, clearSessions, t])

  const importSessionsStore = useCallback(() => useSessionsStore.importBackup(activeUser), [activeUser])

  const tryToImportSessions = useCallback(() => {
    Alert.alert(
      t('alert.importStorageConfirm.title'),
      t('alert.importStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: importSessionsStore,
        },
      ],
      { cancelable: true },
    )
  }, [importSessionsStore, t])

  const exportSessions = useCallback(() => useSessionsStore.exportBackup(activeUser), [activeUser])

  const tryToClearTemplates = useCallback(() => {
    Alert.alert(
      t('alert.cleanStorageConfirm.title'),
      t('alert.cleanStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (getActiveUsername(useUsersStore.getState()) === activeUser) clearTemplates()
          },
        },
      ],
      { cancelable: true },
    )
  }, [activeUser, clearTemplates, t])

  const importTemplatesStore = useCallback(() => useTemplatesStore.importBackup(activeUser), [activeUser])

  const tryToImportTemplates = useCallback(() => {
    Alert.alert(
      t('alert.importStorageConfirm.title'),
      t('alert.importStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: importTemplatesStore,
        },
      ],
      { cancelable: true },
    )
  }, [importTemplatesStore, t])

  const exportTemplates = useCallback(() => useTemplatesStore.exportBackup(activeUser), [activeUser])

  const tryToClearExerciseData = useCallback(() => {
    Alert.alert(
      t('alert.cleanStorageConfirm.title'),
      t('alert.cleanStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: () => {
            if (getActiveUsername(useUsersStore.getState()) === activeUser) clearExerciseData()
          },
        },
      ],
      { cancelable: true },
    )
  }, [activeUser, clearExerciseData, t])

  const importExerciseDataStore = useCallback(() => useExerciseDataStore.importBackup(activeUser), [activeUser])

  const tryToImportExerciseData = useCallback(() => {
    Alert.alert(
      t('alert.importStorageConfirm.title'),
      t('alert.importStorageConfirm.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: importExerciseDataStore,
        },
      ],
      { cancelable: true },
    )
  }, [importExerciseDataStore, t])

  const exportExerciseData = useCallback(() => useExerciseDataStore.exportBackup(activeUser), [activeUser])

  return (
    <View className="flex-1">
      <View className="w-full h-10">
        <Button title={t('action.clearSessions')} color="red" onPress={tryToClearSessions} />
      </View>

      <View className="w-full h-10">
        <Button title={t('action.exportSessions')} color="orange" onPress={exportSessions} />
      </View>

      <View className="w-full h-10">
        <Button title={t('action.importSessions')} color="green" onPress={tryToImportSessions} />
      </View>

      {/*===========================================================*/}

      <View className="w-full h-10 mt-10">
        <Button title={t('action.clearTemplates')} color="red" onPress={tryToClearTemplates} />
      </View>

      <View className="w-full h-10">
        <Button title={t('action.exportTemplates')} color="orange" onPress={exportTemplates} />
      </View>

      <View className="w-full h-10">
        <Button title={t('action.importTemplates')} color="green" onPress={tryToImportTemplates} />
      </View>

      {/*===========================================================*/}

      <View className="w-full h-10 mt-10">
        <Button title={t('action.clearExerciseData')} color="red" onPress={tryToClearExerciseData} />
      </View>

      <View className="w-full h-10">
        <Button title={t('action.exportExerciseData')} color="orange" onPress={exportExerciseData} />
      </View>

      <View className="w-full h-10">
        <Button title={t('action.importExerciseData')} color="green" onPress={tryToImportExerciseData} />
      </View>
    </View>
  )
}
