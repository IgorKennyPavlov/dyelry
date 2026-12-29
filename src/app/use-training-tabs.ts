import { useNavigation, type NavigationProp, type ParamListBase, type StaticParamList } from '@react-navigation/native'

import type { TrainingTabs } from './training-tabs'

type TTabs = NavigationProp<StaticParamList<typeof TrainingTabs>>
export const useTrainingTabs = () => useNavigation<NavigationProp<ParamListBase, string, string>>().getParent<TTabs>('Training')
