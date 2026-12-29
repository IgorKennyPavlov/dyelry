import { useNavigation, type StaticParamList } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

import type { ProgressStack } from './progress-stack'

export const useProgressNavigation = () => useNavigation<NativeStackNavigationProp<StaticParamList<typeof ProgressStack>>>()
