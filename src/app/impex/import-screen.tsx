import type { StaticScreenProps } from '@react-navigation/native'

import { BackupSelection } from './backup-selection'

import type { IImportPreview } from '@/store/file-system'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

type TImportParams = { preview: IImportPreview }

export const ImportScreen = ({ route }: StaticScreenProps<TImportParams>) => {
  const id = useUsersStore(getActiveProfileId)
  return id === route.params.preview.id ? <BackupSelection id={id} preview={route.params.preview} /> : null
}
