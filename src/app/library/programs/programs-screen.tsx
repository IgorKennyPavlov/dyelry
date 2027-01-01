import { ProgramList } from './program-list'

import { TrainingRoot } from '@/app/components/training-root'

export const ProgramsScreen = () => (
  <TrainingRoot titleKey="library" section="programs">
    <ProgramList />
  </TrainingRoot>
)
