import type { PropsWithChildren } from 'react'

import { GameProvider } from './overview/game-provider'
import { ProgressProvider } from './progress-provider'

import { useUsersStore, getActiveProfileId } from '@/store/users-store'

export const ProgressLayout = ({ children }: PropsWithChildren) => {
  const owner = useUsersStore(getActiveProfileId) ?? ''
  return (
    <ProgressProvider key={owner}>
      <GameProvider owner={owner}>{children}</GameProvider>
    </ProgressProvider>
  )
}
