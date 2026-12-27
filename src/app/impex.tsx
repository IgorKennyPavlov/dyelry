import { router, Stack } from 'expo-router'

import { Impex } from '@/features/impex/impex'
import { useOwnerBack } from '@/global/hooks/use-owner-back'

const returnHome = () => router.replace('/session')

const ImpexPage = () => {
  const headerLeft = useOwnerBack(returnHome)
  return (
    <>
      <Stack.Screen options={{ headerLeft }} />
      <Impex />
    </>
  )
}

export default ImpexPage
