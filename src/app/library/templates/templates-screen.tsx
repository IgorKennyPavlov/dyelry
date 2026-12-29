import { TemplateList } from './template-list'

import { TrainingRoot } from '@/app/components/training-root'

export const TemplatesScreen = () => (
  <TrainingRoot titleKey="library" section="template">
    <TemplateList />
  </TrainingRoot>
)
