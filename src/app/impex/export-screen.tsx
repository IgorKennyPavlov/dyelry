import { BackupSelection } from './backup-selection'

import { getActiveProfileId, useUsersStore } from '@/store/users-store'

export const ExportScreen = () => {
  const id = useUsersStore(getActiveProfileId)
  return id ? <BackupSelection key={id} id={id} /> : null
}
