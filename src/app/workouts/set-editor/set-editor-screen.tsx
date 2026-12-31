import type { StaticScreenProps } from '@react-navigation/native'

import { SetEditor } from './set-editor'
import { useIsTemplate } from '../workout-browse-provider'
import type { TSetParams } from './set-params'
import { TemplateSet } from './template-set'

export const SetEditorScreen = ({ route }: StaticScreenProps<TSetParams>) =>
  useIsTemplate() ? <TemplateSet {...route.params} /> : <SetEditor {...route.params} />
