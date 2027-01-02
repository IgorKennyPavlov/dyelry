import { uuid } from 'expo'
import * as DocumentPicker from 'expo-document-picker'
import { Directory, File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

import { readBackup, encodeBackup, type TCollection, type TEntries, type IBackup } from './backup'
import { useExerciseDataStore } from './exercise-data-store'
import { requireOwner } from './restore'
import { ensureDirectory } from './staged-file'

import { attempt, attemptAsync } from '@/shared/attempt'
import { readProgram, type TProgramFile } from '@/shared/programs/format'
import { publicProgram, type TProgram } from '@/shared/programs/program'

export interface IImportPreview extends IBackup {
  id: string
  filename: string
}

export interface IProgramPreview {
  id: string
  filename: string
  program: TProgramFile
}

export const pickFile = async (id: string): Promise<IImportPreview | IProgramPreview | undefined> => {
  requireOwner(id)
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })
  if (result.canceled) return
  const [asset] = result.assets
  if (!asset?.uri) return
  const text = await new File(asset.uri).text()
  requireOwner(id)
  const input = JSON.parse(text)
  if (input?.format === 'DYELryProgram') return { program: readProgram(input), id, filename: asset.name }

  return { ...readBackup(input), id, filename: asset.name }
}

export const shareFile = async (name: string, write: (file: File) => void, type: 'json' | 'png' = 'json') => {
  // A unique cache directory keeps the suggested name stable and avoids replacing a file still being shared.
  const directory = new Directory(Paths.cache, 'dyelry-shares', uuid.v4())
  ensureDirectory(directory)
  const file = new File(directory, name)
  const result = await attemptAsync(async () => {
    write(file)
    await Sharing.shareAsync(
      file.uri,
      type === 'png' ? { mimeType: 'image/png', UTI: 'public.png' } : { mimeType: 'application/json', UTI: 'public.json' },
    )
  })
  const cleanup = attempt(() => directory.delete())
  if (!cleanup.ok) console.warn('Could not remove temporary share', cleanup.error)
  if (!result.ok) throw result.error
}

export const shareBackup = (id: string, entries: TEntries, selection: TCollection[]) => {
  const { name } = requireOwner(id)
  const safe = Array.from(name.replace(/[^\p{L}\p{N} _-]/gu, '_'))
    .slice(0, 40)
    .join('')
  const now = new Date()
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  const text = encodeBackup(entries, selection, now)
  return shareFile(`DYELry-${safe}-${date}.json`, (file) => {
    file.create()
    file.writeSync(text)
    if (file.textSync() !== text) throw Error('Incomplete export')
  })
}

export const shareProgram = (id: string, program: TProgram) => {
  requireOwner(id)
  const data = publicProgram(program, useExerciseDataStore.getState().exerciseData)

  const name = Array.from(program.title.replace(/[^\p{L}\p{N} _-]/gu, '_'))
    .slice(0, 40)
    .join('')

  const text = JSON.stringify(data, null, 2)

  return shareFile(name + '.dyelry.json', (file) => {
    file.create()
    file.writeSync(text)
    if (file.textSync() !== text) throw Error('Incomplete program')
  })
}
