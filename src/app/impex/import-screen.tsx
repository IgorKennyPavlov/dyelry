import type { StaticScreenProps } from '@react-navigation/native'

import { BackupSelection } from './backup-selection'
import { ProgramImport } from './program-import'

import type { IImportPreview, IProgramPreview } from '@/store/file-system'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

type TImportParams = { preview: IImportPreview | IProgramPreview }

export const ImportScreen = ({ route }: StaticScreenProps<TImportParams>) => {
  const id = useUsersStore(getActiveProfileId)
  const { preview } = route.params
  if (id !== preview.id) return null
  return 'program' in preview ? <ProgramImport preview={preview} /> : <BackupSelection id={id} preview={preview} />
}
