import { File, type Directory } from 'expo-file-system'

export const getCurrent = (directory: Directory, key: string) => new File(directory, `${key}.json`)
export const getPrevious = (directory: Directory, key: string) => new File(directory, `${key}.previous`)
export const getStaged = (directory: Directory, key: string) => new File(directory, `${key}.pending`)

export const removeFile = (file: File) => {
  if (file.exists) file.delete()
}

export const ensureDirectory = (directory: Directory) => {
  if (!directory.exists) directory.create({ intermediates: true, idempotent: true })
}

export const prepareStage = (directory: Directory, key: string) => {
  ensureDirectory(directory)
  const staged = getStaged(directory, key)
  removeFile(staged)
  return staged
}

export const sameBytes = (original: Uint8Array, copy: Uint8Array) =>
  copy.length === original.length && original.every((byte, index) => byte === copy[index])

export const verifyCopy = (source: File, destination: File) => {
  const original = source.bytesSync()
  source.copySync(destination)
  if (!sameBytes(original, destination.bytesSync())) throw new Error(`Could not verify copy of ${source.name}`)
}

export const writeStagedText = (directory: Directory, key: string, text: string) => {
  const staged = prepareStage(directory, key)
  staged.create()
  staged.writeSync(text)
  if (staged.textSync() !== text) throw new Error(`Could not verify staged file ${key}`)
  return staged
}
