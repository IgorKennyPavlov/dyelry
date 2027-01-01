import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'
import { z } from 'zod'

import { useRootNavigation } from '@/app/use-root-navigation'
import { attemptAsync } from '@/shared/attempt'
import { pickFile } from '@/store/file-system'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

export const useImport = () => {
  const { t } = useTranslation()
  const navigation = useRootNavigation()
  const id = useUsersStore(getActiveProfileId)

  return async () => {
    if (!id) return

    const result = await attemptAsync(() => pickFile(id))
    if (getActiveProfileId(useUsersStore.getState()) !== id) return
    if (!result.ok) {
      const error = result.error
      if (error instanceof RangeError) return Alert.alert(t('backup.badFile'), t('program.unsupported', { version: error.message }))

      const issue = error instanceof z.ZodError ? error.issues[0] : undefined

      return Alert.alert(t('backup.badFile'), issue && issue.path.length ? issue.path.join('.') + ' · ' + issue.message : t('backup.fileHelp'))
    }

    if (result.value) navigation.navigate('Import', { preview: result.value })
  }
}
