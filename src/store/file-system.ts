import * as DocumentPicker from 'expo-document-picker'
import { File } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { t } from 'i18next'

import type { TWorkoutStore } from './keys'
import { loadWorkoutFile } from './workout-files'
import { decodeWorkout } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'

import { attemptAsync } from '@/shared/attempt'

export type TConfirmBackupImport = (filename: string) => Promise<boolean>

export const exportStoreAsync = async (collection: TWorkoutStore, key: string) => {
  const exported = await attemptAsync(async () => {
    const { uri } = loadWorkoutFile(collection, key)
    await Sharing.shareAsync(uri)
  })
  if (!exported.ok) {
    alert(`${t('alert.workoutExportFailed')}
${key}: ${String(exported.error)}`)
  }
}

export const importStoreAsync = async (
  collection: TWorkoutStore,
  key: string,
  confirm: TConfirmBackupImport,
  replace: (envelope: IWorkoutEnvelope) => void,
) => {
  const imported = await attemptAsync(async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })
    if (result.canceled) return

    const asset = result.assets[0]
    if (!asset?.uri) return

    const importedFile = new File(asset.uri)
    const text = await importedFile.text()
    const { envelope } = decodeWorkout(text, collection, `Import ${collection}`)
    if (await confirm(asset.name)) replace(envelope)
  })
  if (!imported.ok) {
    const { error } = imported
    alert(`${t('alert.workoutImportFailed')} (${key})
${error instanceof Error ? error.message : String(error)}`)
  }
}
