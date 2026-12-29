import { TrainingRoot } from '@/components/training-root'
import { TemplateList } from '@/features/workouts/template/template-list'

export const TemplatesScreen = () => (
  <TrainingRoot titleKey="library" section="template">
    <TemplateList />
  </TrainingRoot>
)
