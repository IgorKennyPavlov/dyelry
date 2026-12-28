import { Directory, File, Paths } from 'expo-file-system'

import { getCurrent, getPrevious, getStaged, removeFile, ensureDirectory, prepareStage, sameBytes, verifyCopy, writeStagedText } from './staged-file'
import { decodeUsers, encodeUsers } from './users-json'
import type { TUsers } from './users-json'
import { decodeWorkout } from './workout-json'
import { EXERCISE_DATA, getWorkoutStoreKey, SESSIONS, USERS, WORKOUT_STORES } from '../keys'

import { attempt } from '@/global/attempt'

const documentDirectory = () => new Directory(Paths.document, 'dyelry')
const workoutCollection = (key: string) =>
  WORKOUT_STORES.find((collection) => key === collection || (key.startsWith(`${collection}-`) && key.length > collection.length + 1))
const isStoreKey = (key: string) => !key.includes('/') && !key.includes('\0') && (key === USERS || !!workoutCollection(key))

const getDirectory = (root: Directory, key: string) => {
  if (!isStoreKey(key)) throw new Error(`Invalid store key ${JSON.stringify(key)}`)
  return new Directory(root, key)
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
      cache.list().forEach((entry) => {
        if (!(entry instanceof Directory)) return
        const key = entry.name
        if (!isStoreKey(key) || keys.has(key) || excluded.includes(key)) return
        const hasStore = attempt(() =>
          entry.list().some((file) => file instanceof File && (file.name === `${key}.json` || file.name === `${key}.previous`)),
        )
        if (!hasStore.ok) failures.set(key, `${key}: ${String(hasStore.error)}`)
        else if (hasStore.value) keys.add(key)
      })
    }
  })
  if (!scan.ok) failures.set('', String(scan.error))

  keys.forEach((key) => {
    if (excluded.includes(key)) return
    const relocated = attempt(() => resolveStoreFile(key))
    if (!relocated.ok) {
      const { error } = relocated
      failures.set(key, `${key}: ${error instanceof Error ? error.message : String(error)}`)
    }
  })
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

interface IProfileFile {
  directory: Directory
  original: File
  savedDirectory: Directory
  saved: File
}

const visitProfileFiles = (deletion: Directory, keys: string[], visit: (file: IProfileFile) => void) => {
  const areas = [
    [Paths.cache, 'cache'],
    [documentDirectory(), 'documents'],
  ] as const
  const fileGetters = [getStaged, getPrevious, getCurrent]
  areas.forEach(([root, area]) => {
    const savedDirectory = new Directory(deletion, area)
    keys.forEach((key) => {
      const directory = getDirectory(root, key)
      fileGetters.forEach((getFile) => {
        const original = getFile(directory, key)
        visit({ directory, original, savedDirectory, saved: new File(savedDirectory, original.name) })
      })
    })
  })
}

const stageProfileDeletion = (username: string) => {
  const deletion = deletionDirectory()
  // Resolve all paths before checking the originals. Recovery uses the same traversal one file at a time.
  const candidates: IProfileFile[] = []
  visitProfileFiles(deletion, profileKeys(username), (file) => candidates.push(file))
  const files = candidates.filter(({ original }) => original.exists)
  if (!files.length) return

  files.forEach(({ original, savedDirectory, saved }) => {
    ensureDirectory(savedDirectory)
    verifyCopy(original, saved)
  })

  // Publish the recovery marker only after every backup is verified. Until then, all originals are untouched.
  const text = JSON.stringify(username)
  const marker = getCurrent(deletion, 'profile')
  writeStagedText(deletion, 'profile', text).moveSync(marker)
  if (marker.textSync() !== text) throw new Error('Could not verify the profile deletion marker')
  files.forEach(({ original }) => removeFile(original))
}

export const recoverProfileDeletion = (key?: string) => {
  recoverLoadConversion()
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
    visitProfileFiles(deletion, keys, ({ directory, original, saved }) => {
      if (!saved.exists || (original.exists && sameBytes(saved.bytesSync(), original.bytesSync()))) return
      ensureDirectory(directory)
      removeFile(original)
      verifyCopy(saved, original)
    })
  }
  deletion.delete()
}

export const saveUserIndex = (users: TUsers, deleted?: string, weeklyTargets?: unknown) => {
  recoverProfileDeletion()
  resolveStoreFile(USERS)
  const text = encodeUsers(users, weeklyTargets)
  if (!deleted || ownsProfileFiles(users, deleted)) return replaceStoreFile(USERS, text)

  const publication = attempt(() => replaceStoreFile(USERS, text, () => stageProfileDeletion(deleted)))
  const recovery = attempt(() => recoverProfileDeletion())
  if (!recovery.ok) console.warn('Profile deletion recovery will retry', recovery.error)
  if (!publication.ok) throw publication.error
}

// Both originals remain at fixed .previous paths until removing the marker commits the pair.
// A crash during rollback can retry safely because each restored file consumes its .previous.
const conversionMarker = () => getCurrent(documentDirectory(), 'load-conversion')
const recoverLoadConversion = () => {
  const marker = conversionMarker()
  if (!marker.exists) return
  const keys: unknown = JSON.parse(marker.textSync())
  if (
    !Array.isArray(keys) ||
    keys.length !== 2 ||
    keys.some((key) => typeof key !== 'string' || !isStoreKey(key)) ||
    workoutCollection(keys[0]) !== SESSIONS ||
    keys[1] !== EXERCISE_DATA + keys[0].slice(SESSIONS.length)
  )
    throw Error('Invalid conversion marker')
  keys.forEach((key) => {
    const directory = getDirectory(documentDirectory(), key)
    const previous = getPrevious(directory, key)
    const current = getCurrent(directory, key)
    if (previous.exists) {
      validate(previous, key)
      removeFile(current)
      previous.moveSync(current)
    }
    validate(current, key)
  })
  marker.delete()
}

interface IWorkoutReplacement {
  key: string
  text: string
}

export const replaceLoadFiles = (sessions: IWorkoutReplacement, data: IWorkoutReplacement) => {
  const changes = [sessions, data]
  const files = changes.map(({ key, text }) => {
    const current = resolveStoreFile(key)
    validate(current, key)
    const directory = getDirectory(documentDirectory(), key)
    const previous = getPrevious(directory, key)
    removeFile(previous)
    const staged = writeStagedText(directory, key, text)
    validate(staged, key)
    return { current, previous, staged }
  })
  const marker = conversionMarker()
  writeStagedText(documentDirectory(), 'load-conversion', JSON.stringify(changes.map((change) => change.key))).moveSync(marker)
  const saved = attempt(() => {
    files.forEach(({ current, previous, staged }) => {
      new File(current).moveSync(previous)
      staged.moveSync(current)
    })
    marker.delete()
  })
  if (!saved.ok) {
    recoverLoadConversion()
    throw saved.error
  }
  files.forEach(({ previous }) => attempt(() => removeFile(previous)))
}
