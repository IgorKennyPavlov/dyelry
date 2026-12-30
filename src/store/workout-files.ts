import type { TWorkoutStore } from './keys'
import { replaceStoreFile, resolveStoreFile } from './store-files'
import { decodeWorkout, emptyWorkoutEnvelope } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'

export const replaceWorkoutFile = (key: string, envelope: IWorkoutEnvelope) => replaceStoreFile(key, JSON.stringify(envelope))

export const loadWorkoutFile = (collection: TWorkoutStore, key: string) => {
  const file = resolveStoreFile(key)
  if (file.exists) return decodeWorkout(file.textSync(), collection, key)
  const envelope = emptyWorkoutEnvelope(collection)
  replaceWorkoutFile(key, envelope)
  return envelope
}
