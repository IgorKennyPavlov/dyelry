import { TrainingRoot } from '@/components/training-root'
import { SessionList } from '@/features/workouts/session/session-list'

export const SessionsScreen = () => (
  <TrainingRoot titleKey="sessionList">
    <SessionList />
  </TrainingRoot>
)
