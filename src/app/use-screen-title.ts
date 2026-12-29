import { useNavigation } from '@react-navigation/native'
import { useLayoutEffect } from 'react'

export const useScreenTitle = (title?: string) => {
  const navigation = useNavigation()
  useLayoutEffect(() => {
    if (title !== undefined) navigation.setOptions({ title })
  }, [navigation, title])
}
