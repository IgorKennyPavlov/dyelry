import { useTranslation } from 'react-i18next'
import { ScrollView } from 'react-native'

import { BackupSection } from './backup-section'

import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

export const Impex = () => {
  const { t } = useTranslation()
  const activeUser = useUsersStore(getActiveUsername)

  const clearSessions = useSessionsStore((state) => state.clearSessions)
  const clearTemplates = useTemplatesStore((state) => state.clearSessions)
  const clearExerciseData = useExerciseDataStore((state) => state.clearExerciseData)

  return (
    <ScrollView className="flex-1">
      <BackupSection
        activeUser={activeUser}
        collectionLabel={t('alert.importStorageConfirm.collections.sessions')}
        clearLabel={t('action.clearSessions')}
        exportLabel={t('action.exportSessions')}
        importLabel={t('action.importSessions')}
        onClear={clearSessions}
        onExport={() => useSessionsStore.exportBackup(activeUser)}
        onImport={useSessionsStore.importBackup}
      />
      <BackupSection
        activeUser={activeUser}
        collectionLabel={t('alert.importStorageConfirm.collections.templates')}
        clearLabel={t('action.clearTemplates')}
        exportLabel={t('action.exportTemplates')}
        importLabel={t('action.importTemplates')}
        withTopSpacing
        onClear={clearTemplates}
        onExport={() => useTemplatesStore.exportBackup(activeUser)}
        onImport={useTemplatesStore.importBackup}
      />
      <BackupSection
        activeUser={activeUser}
        collectionLabel={t('alert.importStorageConfirm.collections.exerciseData')}
        clearLabel={t('action.clearExerciseData')}
        exportLabel={t('action.exportExerciseData')}
        importLabel={t('action.importExerciseData')}
        withTopSpacing
        onClear={clearExerciseData}
        onExport={() => useExerciseDataStore.exportBackup(activeUser)}
        onImport={useExerciseDataStore.importBackup}
      />
    </ScrollView>
  )
}
