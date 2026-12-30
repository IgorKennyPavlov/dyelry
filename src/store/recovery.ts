import { validateEntry } from './backup'
import { shareFile } from './file-system'
import { filename, getWorkoutStoreKey, PROFILE_STORES, type TProfileStore } from './keys'
import { requireOwner } from './restore'
import { sameBytes } from './staged-file'
import { committedSource } from './store-files'

import { attempt } from '@/shared/attempt'

interface IFailure {
  id: string
  collection: TProfileStore
}
interface IOriginal extends IFailure {
  status: 'available'
  previous: boolean
  bytes: Uint8Array
}
interface IUnavailable extends IFailure {
  status: 'unavailable'
}
export type TFailure = IOriginal | IUnavailable

const source = ({ id, collection }: IFailure) => {
  requireOwner(id)
  if (!PROFILE_STORES.includes(collection)) throw Error('Unsupported collection')
  return committedSource(getWorkoutStoreKey(collection, id))
}

// A load error can also be a transient write failure. Only offer original
// bytes for a committed file that actually fails collection validation.
export const captureFailure = (id: string, collection: TProfileStore): TFailure | undefined => {
  const result = attempt(() => {
    const { file, previous } = source({ id, collection })
    const bytes = file.bytesSync()
    if (attempt(() => validateEntry(collection, file.textSync())).ok) return
    return { status: 'available' as const, id, collection, previous, bytes }
  })
  return result.ok ? result.value : { status: 'unavailable', id, collection }
}

export const shareOriginal = async (issue: IOriginal) => {
  const { file, previous } = source(issue)
  if (previous !== issue.previous || !sameBytes(issue.bytes, file.bytesSync())) throw Error('Original changed')
  const name = `DYELry-${filename(issue.collection)}-${previous ? 'previous' : 'original'}.json`
  await shareFile(name, (copy) => {
    file.copySync(copy)
    if (!sameBytes(issue.bytes, copy.bytesSync())) throw Error('Incomplete copy')
  })
}
