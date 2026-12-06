import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo } from 'react'
import { Text } from 'react-native'

import { LangSelector } from '@/components/i18n/lang-selector'
import { USERS } from '@/store/keys'
import { useUsersStore } from '@/store/persistent-store/users-store'

export const HeaderMenu = () => {
  const { [USERS]: users, signOut } = useUsersStore()

  const activeUser = useMemo(() => Object.keys(users).find((key) => users[key]), [users])

  return (
    <>
      <LangSelector className="mr-3" />
      <Text className="mr-3 text-white">{activeUser}</Text>
      <Ionicons name="exit-outline" color="#fff" size={32} onPress={signOut} />
    </>
  )
}
