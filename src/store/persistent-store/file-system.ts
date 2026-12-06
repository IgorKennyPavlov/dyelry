import * as DocumentPicker from 'expo-document-picker'
import { File, Directory, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { t } from 'i18next'

import { loadWorkoutFile } from './workout-files'
import { decodeWorkout } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'
import { getWorkoutStoreKey, WORKOUT_STORES } from '../keys'
import type { TWorkoutStore } from '../keys'

const ensureStore = (key: string) => {
  const storeDir = new Directory(Paths.cache, `${key}/`)

  if (!storeDir.exists) {
    storeDir.create()
  }

  const storeFile = new File(storeDir, `${key}.json`)

  if (!storeFile.exists) {
    const defaultStore = JSON.stringify({ state: {}, version: 0 })
    storeFile.create()
    storeFile.write(defaultStore)
  }

  return storeFile
}

const getItem = async (key: string) => {
  try {
    const file = ensureStore(key)
    return await file.text()
  } catch (e) {
    console.error('FileSystem: Failed to load storage', e)
  }
}

const setItem = async (key: string, data: string) => {
  try {
    const file = ensureStore(key)
    file.write(data)
  } catch (e) {
    console.error('FileSystem: Failed to save storage', e)
  }
}

const removeItem = async (key: string) => {
  try {
    const file = ensureStore(key)
    file.delete()
  } catch (e) {
    console.error('FileSystem: Failed to remove storage', e)
  }
}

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
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' })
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

export const clearUserStoredData = async (username: string) => {
  try {
    const cache = new Directory(Paths.cache)
    if (!cache.exists) return
    const keys = new Set(WORKOUT_STORES.map((collection) => getWorkoutStoreKey(collection, username)))
    for (const entry of cache.list()) {
      if (entry instanceof Directory && keys.has(entry.name)) entry.delete()
    }
  } catch (error) {
    console.error(`FileSystem: Failed to clear data of user ${username}`, error)
  }
}

export const fileSystemStorage = {
  getItem,
  setItem,
  removeItem,
}
