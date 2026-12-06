import { replaceStoreFile, resolveStoreFile } from './store-files'
import { decodeWorkout, emptyWorkoutEnvelope } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'
import type { TWorkoutStore } from '../keys'

export const replaceWorkoutFile = (key: string, envelope: IWorkoutEnvelope) => replaceStoreFile(key, JSON.stringify(envelope))

export const loadWorkoutFile = (collection: TWorkoutStore, key: string) => {
  const file = resolveStoreFile(key)
  if (!file.exists) {
    const envelope = emptyWorkoutEnvelope(collection)
    replaceWorkoutFile(key, envelope)
    return { envelope, uri: file.uri }
  }

  const { envelope, migrated } = decodeWorkout(file.textSync(), collection, key, true)
  if (migrated) replaceWorkoutFile(key, envelope)
  return { envelope, uri: file.uri }
}
