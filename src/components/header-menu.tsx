import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo } from 'react'
import { Text } from 'react-native'

import { LangSelector } from '@/components/i18n/lang-selector'
import { lightColors } from '@/global/styles/light-colors'
import { USERS } from '@/store/keys'
import { useUsersStore } from '@/store/persistent-store/users-store'

export const HeaderMenu = () => {
  const { [USERS]: users, signOut } = useUsersStore()

  const activeUser = useMemo(() => Object.keys(users).find((key) => users[key]), [users])

  return (
    <>
      <LangSelector className="mr-3" />
      <Text className="mr-3 text-header-foreground">{activeUser}</Text>
      <Ionicons name="exit-outline" color={lightColors.header.foreground} size={32} onPress={signOut} />
    </>
  )
}
