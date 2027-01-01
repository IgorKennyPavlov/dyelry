import { Directory, File, Paths } from 'expo-file-system'
import { z } from 'zod'

import { filename, getWorkoutStoreKey, PROFILE_STORES, SETTINGS, USERS } from './keys'
import { getCurrent, getPrevious, getStaged, removeFile, writeStagedText } from './staged-file'
import { profileId, profileIndex, type TProfileIndex } from './users-json'

import { attempt } from '@/shared/attempt'

const root = () => new Directory(Paths.document, 'dyelry')
const profiles = () => new Directory(root(), 'profiles')
const paths = (key: string) => {
  const [id, name, ...rest] = key.split('/')
  if (key === SETTINGS) return { directory: root(), name: key }
  if (key === USERS) return { directory: profiles(), name: key }
  if (rest.length || (name !== 'progress' && !PROFILE_STORES.some((store) => filename(store) === name))) throw Error('Invalid collection')
  return { directory: new Directory(profiles(), profileId.parse(id)), name }
}
const files = (key: string) => {
  const { directory, name } = paths(key)
  return { directory, name, current: getCurrent(directory, name), previous: getPrevious(directory, name) }
}
const marker = () => getCurrent(root(), 'transaction')
const journal = z
  .array(z.strictObject({ key: z.string(), existed: z.boolean() }))
  .min(1)
  .max(PROFILE_STORES.length + 2)

// Removing the journal commits the batch. Until then, a restart rolls every
// participant back. Consuming each previous file makes rollback retryable.
export const recoverTransaction = () => {
  const file = marker()
  if (!file.exists) return
  const entries = journal.parse(JSON.parse(file.textSync())).map(({ key, existed }) => ({ ...files(key), existed }))
  entries.forEach(({ current, previous, existed }) => {
    if (!existed) removeFile(current)
    else if (previous.exists) {
      removeFile(current)
      previous.moveSync(current)
    } else if (!current.exists) throw Error('Missing original during rollback')
  })
  file.delete()
}

export const resolveStoreFile = (key: string) => {
  recoverTransaction()
  const { current, previous } = files(key)
  return !current.exists && previous.exists ? previous : current
}

interface IReplacement {
  key: string
  text: string | null
}

const prepare = ({ key, text }: IReplacement) => {
  const { directory, name, current, previous } = files(key)
  if (!current.exists && previous.exists) new File(previous).moveSync(current)
  else removeFile(previous)
  const staged = text === null ? undefined : writeStagedText(directory, name, text)
  if (!staged) removeFile(getStaged(directory, name))
  return { key, existed: current.exists, current, previous, staged }
}

const cleanup = (previous: File) => {
  const result = attempt(() => removeFile(previous))
  if (!result.ok) console.warn('Could not remove previous file', result.error)
}

const publish = ({ current, previous, staged }: ReturnType<typeof prepare>) => {
  // moveSync changes its receiver's URI. Preserve the fixed path handles.
  if (current.exists) new File(current).moveSync(previous)
  staged?.moveSync(current)
}

export const replaceStoreFile = (key: string, text: string) => {
  recoverTransaction()
  const change = prepare({ key, text })
  const result = attempt(() => publish(change))
  const { current, previous } = change
  if (!result.ok) {
    if (!current.exists && previous.exists) {
      const restored = attempt(() => previous.moveSync(current))
      if (!restored.ok) console.warn('Will retry with the previous file', restored.error)
    }
    throw result.error
  }
  cleanup(previous)
}

// Keep staging, publication and rollback synchronous so another JS operation
// cannot observe a half-installed conversion, profile deletion or restore.
export const replaceStoreFiles = (changes: IReplacement[]) => {
  recoverTransaction()
  if (new Set(changes.map((change) => change.key)).size !== changes.length) throw Error('Duplicate collection')
  const prepared = changes.map(prepare)
  const entries = journal.parse(prepared.map(({ key, existed }) => ({ key, existed })))
  const file = marker()
  writeStagedText(root(), 'transaction', JSON.stringify(entries)).moveSync(file)
  const result = attempt(() => {
    prepared.forEach(publish)
    file.delete()
  })
  if (!result.ok) {
    const restored = attempt(recoverTransaction)
    if (!restored.ok) console.warn('Will retry transaction recovery', restored.error)
    throw result.error
  }
  prepared.forEach(({ previous }) => cleanup(previous))
}

export const saveUserIndex = (index: TProfileIndex, deleted?: string) => {
  const text = JSON.stringify(profileIndex.parse(index))
  if (!deleted) return replaceStoreFile(USERS, text)
  const directory = new Directory(profiles(), profileId.parse(deleted))
  replaceStoreFiles([
    ...PROFILE_STORES.map((store) => ({ key: getWorkoutStoreKey(store, deleted), text: null })),
    { key: deleted + '/progress', text: null },
    { key: USERS, text },
  ])
  if (directory.exists) attempt(() => directory.delete())
}

// Recovery is read-only. Leave interrupted transactions to the normal loader.
export const committedSource = (key: string) => {
  if (marker().exists) throw Error('Storage recovery pending')
  const { current, previous } = files(key)
  if (current.exists) return { file: current, previous: false }
  if (previous.exists) return { file: previous, previous: true }
  throw Error('Original unavailable')
}
