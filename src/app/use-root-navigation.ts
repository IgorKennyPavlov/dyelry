import { useNavigation, type StaticParamList, type NavigationProp } from '@react-navigation/native'

import type { RootStack } from './root-stack'

export const useRootNavigation = () => useNavigation<NavigationProp<StaticParamList<typeof RootStack>>>()
