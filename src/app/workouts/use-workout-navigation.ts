import { useNavigation, type StaticParamList } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

import type { TemplatesStack } from '@/app/library/templates/templates-stack'
import type { SessionsStack } from '@/app/sessions/sessions-stack'

type TSessionRoutes = StaticParamList<typeof SessionsStack>
type TTemplateRoutes = StaticParamList<typeof TemplatesStack>
type TWorkoutRoutes = Pick<TSessionRoutes, keyof TSessionRoutes & keyof TTemplateRoutes>

export const useWorkoutNavigation = () => useNavigation<NativeStackNavigationProp<TWorkoutRoutes>>()
export const useSessionNavigation = () => useNavigation<NativeStackNavigationProp<TSessionRoutes>>()
