import { SessionList } from './session-list/session-list'

import { TrainingRoot } from '@/app/components/training-root'

export const SessionsScreen = () => (
  <TrainingRoot titleKey="sessionList">
    <SessionList />
  </TrainingRoot>
)
