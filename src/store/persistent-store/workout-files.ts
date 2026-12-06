import { File, Directory, Paths } from 'expo-file-system'

import { decodeWorkout, emptyWorkoutEnvelope } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'
import type { TWorkoutStore } from '../keys'

const workoutFiles = (key: string) => {
  const directory = new Directory(Paths.cache, key)
  return {
    directory,
    current: new File(directory, `${key}.json`),
    staged: new File(directory, `${key}.pending`),
    previous: new File(directory, `${key}.previous`),
  }
}

const discardPrevious = (file: File) => {
  try {
    if (file.exists) file.delete()
  } catch (error) {
    console.warn(`Could not remove replaced workout file ${file.name}`, error)
  }
}

export const replaceWorkoutFile = (key: string, envelope: IWorkoutEnvelope) => {
  const { directory, current, staged, previous } = workoutFiles(key)
  if (!directory.exists) directory.create()

  const text = JSON.stringify(envelope)
  if (staged.exists) staged.delete()
  staged.create()
  staged.write(text)
  if (staged.textSync() !== text) throw new Error(`Could not verify staged workout file ${key}`)

  // Expo moves require an empty destination. Keep the previous file authoritative until the staged file is in place.
  // File.move also changes the URI of its receiver, so use a separate handle when moving away from current.
  if (current.exists) {
    if (previous.exists) previous.delete()
    new File(current).move(previous)
  }
  try {
    staged.move(current)
  } catch (error) {
    if (!current.exists && previous.exists) {
      try {
        new File(previous).move(current)
      } catch (restoreError) {
        console.warn(`Could not restore ${key} immediately. Retry will use the previous file`, restoreError)
      }
    }
    throw error
  }
  discardPrevious(previous)
}

export const loadWorkoutFile = (collection: TWorkoutStore, key: string) => {
  const { current, previous } = workoutFiles(key)
  const source = current.exists ? current : previous
  if (!source.exists) {
    const envelope = emptyWorkoutEnvelope(collection)
    replaceWorkoutFile(key, envelope)
    return { envelope, uri: current.uri }
  }

  const { envelope, migrated } = decodeWorkout(source.textSync(), collection, key, true)
  if (migrated) {
    replaceWorkoutFile(key, envelope)
  } else if (source === previous) {
    new File(previous).move(current)
  }
  return { envelope, uri: current.uri }
}
