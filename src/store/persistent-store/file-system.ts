import * as DocumentPicker from 'expo-document-picker'
import { File } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { t } from 'i18next'

import { loadWorkoutFile } from './workout-files'
import { decodeWorkout } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'
import type { TWorkoutStore } from '../keys'

export const exportStoreAsync = async (collection: TWorkoutStore, key: string) => {
  try {
    const { uri } = loadWorkoutFile(collection, key)
    await Sharing.shareAsync(uri)
  } catch (error) {
    alert(`${t('alert.workoutExportFailed')}
${key}: ${String(error)}`)
  }
}

export const importStoreAsync = async (collection: TWorkoutStore, key: string, replace: (envelope: IWorkoutEnvelope) => void) => {
  try {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })
    if (result.canceled) return

    const uri = result.assets[0]?.uri
    if (!uri) return

    const importedFile = new File(uri)
    const text = await importedFile.text()
    const { envelope } = decodeWorkout(text, collection, `Import ${key}`)
    replace(envelope)
  } catch (error) {
    alert(`${t('alert.workoutImportFailed')} (${key})
${error instanceof Error ? error.message : String(error)}`)
  }
}
