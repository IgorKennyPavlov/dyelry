import type { StaticScreenProps } from '@react-navigation/native'

import { BackupSelection } from './backup-selection'

import type { TCollection } from '@/store/backup'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

type TExportParams = { initial: TCollection[] }
export const ExportScreen = ({ route }: StaticScreenProps<TExportParams | undefined>) => {
  const id = useUsersStore(getActiveProfileId)
  return id ? <BackupSelection key={id} id={id} initial={route.params?.initial} /> : null
}
