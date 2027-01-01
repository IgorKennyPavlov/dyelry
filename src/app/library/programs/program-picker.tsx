import { SafeAreaView } from 'react-native-safe-area-context'

import { ProgramList } from './program-list'

export const ProgramPicker = () => (
  <SafeAreaView className="flex-1" edges={['bottom']}>
    <ProgramList picker />
  </SafeAreaView>
)
