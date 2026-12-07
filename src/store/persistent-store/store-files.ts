import { Directory, File, Paths } from 'expo-file-system'

import { decodeUsers, encodeUsers } from './users-json'
import type { TUsers } from './users-json'
import { decodeWorkout } from './workout-json'
import { getWorkoutStoreKey, SESSIONS, USERS, WORKOUT_STORES } from '../keys'

import { attempt } from '@/global/attempt'

const documentDirectory = () => new Directory(Paths.document, 'dyelry')
const workoutCollection = (key: string) =>
  WORKOUT_STORES.find((collection) => key === collection || (key.startsWith(`${collection}-`) && key.length > collection.length + 1))
const isStoreKey = (key: string) => !key.includes('/') && !key.includes('\0') && (key === USERS || !!workoutCollection(key))

const getDirectory = (root: Directory, key: string) => {
  if (!isStoreKey(key)) throw new Error(`Invalid store key ${JSON.stringify(key)}`)
  return new Directory(root, key)
}

const getCurrent = (directory: Directory, key: string) => new File(directory, `${key}.json`)
const getPrevious = (directory: Directory, key: string) => new File(directory, `${key}.previous`)
const getStaged = (directory: Directory, key: string) => new File(directory, `${key}.pending`)

const removeFile = (file: File) => {
  if (file.exists) file.delete()
}

const ensureDirectory = (directory: Directory) => {
  if (!directory.exists) directory.create({ intermediates: true, idempotent: true })
}

const prepareStage = (directory: Directory, key: string) => {
  ensureDirectory(directory)
  const staged = getStaged(directory, key)
  removeFile(staged)
  return staged
}

const sameBytes = (original: Uint8Array, copy: Uint8Array) => copy.length === original.length && original.every((byte, index) => byte === copy[index])

const verifyCopy = (source: File, destination: File) => {
  const original = source.bytesSync()
  source.copySync(destination)
  if (!sameBytes(original, destination.bytesSync())) throw new Error(`Could not verify copy of ${source.name}`)
}

const writeStagedText = (directory: Directory, key: string, text: string) => {
  const staged = prepareStage(directory, key)
  staged.create()
  staged.writeSync(text)
  if (staged.textSync() !== text) throw new Error(`Could not verify staged file ${key}`)
  return staged
}

const validate = (file: File, key: string) => {
  const text = file.textSync()
  if (key === USERS) {
    decodeUsers(text)
  } else {
    const collection = workoutCollection(key)
    if (!collection) throw new Error(`Invalid workout store key ${JSON.stringify(key)}`)
    decodeWorkout(text, collection, key, true)
  }
}

// Keep resolution, staging and publication synchronous so storage calls cannot interleave on the JS thread.
export const resolveStoreFile = (key: string) => {
  recoverProfileDeletion(key)
  const directory = getDirectory(documentDirectory(), key)
  const current = getCurrent(directory, key)
  if (current.exists) return current

  const previous = getPrevious(directory, key)
  if (previous.exists) {
    validate(previous, key)
    previous.moveSync(current)
    return current
  }

  const cacheDirectory = getDirectory(Paths.cache, key)
  const cacheCurrent = getCurrent(cacheDirectory, key)
  const legacy = cacheCurrent.exists ? cacheCurrent : getPrevious(cacheDirectory, key)
  if (!legacy.exists) return current

  validate(legacy, key)
  const original = legacy.bytesSync()
  const staged = prepareStage(directory, key)
  legacy.copySync(staged)
  const copy = staged.bytesSync()
  if (!sameBytes(original, copy)) {
    throw new Error(`Could not verify relocated file ${key}`)
  }
  staged.moveSync(current)
  return current
}

export const relocateLegacyStores = (excluded: readonly string[] = []) => {
  const failures = new Map<string, string>()
  const keys = new Set<string>([USERS, ...WORKOUT_STORES])
  const scan = attempt(() => {
    const cache = Paths.cache
    if (cache.exists) {
      for (const entry of cache.list()) {
        if (!(entry instanceof Directory)) continue
        const key = entry.name
        if (!isStoreKey(key) || keys.has(key) || excluded.includes(key)) continue
        const hasStore = attempt(() =>
          entry.list().some((file) => file instanceof File && (file.name === `${key}.json` || file.name === `${key}.previous`)),
        )
        if (!hasStore.ok) failures.set(key, `${key}: ${String(hasStore.error)}`)
        else if (hasStore.value) keys.add(key)
      }
    }
  })
  if (!scan.ok) failures.set('', String(scan.error))

  for (const key of keys) {
    if (excluded.includes(key)) continue
    const relocated = attempt(() => resolveStoreFile(key))
    if (!relocated.ok) {
      const { error } = relocated
      failures.set(key, `${key}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  return failures
}

export const replaceStoreFile = (key: string, text: string, beforePublish?: () => void) => {
  recoverProfileDeletion(key)
  const directory = getDirectory(documentDirectory(), key)
  const current = getCurrent(directory, key)
  const previous = getPrevious(directory, key)
  const staged = writeStagedText(directory, key, text)
  beforePublish?.()

  // File.moveSync changes its receiver's URI. Keep separate handles for the fixed current and previous paths.
  if (current.exists) {
    removeFile(previous)
    new File(current).moveSync(previous)
  }
  const installed = attempt(() => staged.moveSync(current))
  if (!installed.ok) {
    if (!current.exists && previous.exists) {
      const restored = attempt(() => new File(previous).moveSync(current))
      if (!restored.ok) {
        console.warn(`Could not restore ${key} immediately. Retry will use the previous file`, restored.error)
      }
    }
    throw installed.error
  }
  const cleanup = attempt(() => removeFile(previous))
  if (!cleanup.ok) console.warn(`Could not remove replaced file ${key}`, cleanup.error)
}

const deletionDirectory = () => new Directory(documentDirectory(), 'profile-deletion')
const profileKeys = (username: string) => WORKOUT_STORES.map((collection) => getWorkoutStoreKey(collection, username)).filter(isStoreKey)

// Legacy profile names that differ only by spaces and underscores can own the same files.
const ownsProfileFiles = (users: TUsers, username: string) => {
  const key = getWorkoutStoreKey(SESSIONS, username)
  return Object.keys(users).some((name) => getWorkoutStoreKey(SESSIONS, name) === key)
}

function* profileFiles(deletion: Directory, keys: string[]) {
  for (const [root, area] of [
    [Paths.cache, 'cache'],
    [documentDirectory(), 'documents'],
  ] as const) {
    const savedDirectory = new Directory(deletion, area)
    for (const key of keys) {
      const directory = getDirectory(root, key)
      for (const getFile of [getStaged, getPrevious, getCurrent]) {
        const original = getFile(directory, key)
        yield { directory, original, savedDirectory, saved: new File(savedDirectory, original.name) }
      }
    }
  }
}

const stageProfileDeletion = (username: string) => {
  const deletion = deletionDirectory()
  const files = [...profileFiles(deletion, profileKeys(username))].filter(({ original }) => original.exists)
  if (!files.length) return

  for (const { original, savedDirectory, saved } of files) {
    ensureDirectory(savedDirectory)
    verifyCopy(original, saved)
  }

  // Publish the recovery marker only after every backup is verified. Until then, all originals are untouched.
  const text = JSON.stringify(username)
  const marker = getCurrent(deletion, 'profile')
  writeStagedText(deletion, 'profile', text).moveSync(marker)
  if (marker.textSync() !== text) throw new Error('Could not verify the profile deletion marker')
  for (const { original } of files) removeFile(original)
}

export const recoverProfileDeletion = (key?: string) => {
  if (key !== undefined && (key === USERS || WORKOUT_STORES.some((collection) => collection === key))) return
  const deletion = deletionDirectory()
  const marker = getCurrent(deletion, 'profile')
  if (!marker.exists) {
    if (key === undefined && deletion.exists) deletion.delete()
    return
  }

  const username: unknown = JSON.parse(marker.textSync())
  if (typeof username !== 'string' || !username) throw new Error('Invalid profile deletion marker')
  const keys = profileKeys(username)
  if (key !== undefined && !keys.includes(key)) return

  // The authoritative index determines whether to restore the originals or finish a committed deletion.
  const index = resolveStoreFile(USERS)
  if (!index.exists) throw new Error('The profile index is missing during deletion recovery')
  if (ownsProfileFiles(decodeUsers(index.textSync()), username)) {
    for (const { directory, original, saved } of profileFiles(deletion, keys)) {
      if (!saved.exists || (original.exists && sameBytes(saved.bytesSync(), original.bytesSync()))) continue
      ensureDirectory(directory)
      removeFile(original)
      verifyCopy(saved, original)
    }
  }
  deletion.delete()
}

export const saveUserIndex = (users: TUsers, deleted?: string) => {
  recoverProfileDeletion()
  resolveStoreFile(USERS)
  const text = encodeUsers(users)
  if (!deleted || ownsProfileFiles(users, deleted)) return replaceStoreFile(USERS, text)

  // eslint-disable-next-line dyelry/prefer-attempt -- Resolve the deletion marker even when publishing the index throws.
  try {
    replaceStoreFile(USERS, text, () => stageProfileDeletion(deleted))
  } finally {
    const recovery = attempt(() => recoverProfileDeletion())
    if (!recovery.ok) console.warn('Profile deletion recovery will retry', recovery.error)
  }
}
