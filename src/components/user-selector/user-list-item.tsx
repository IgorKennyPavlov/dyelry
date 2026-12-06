import AntDesign from '@expo/vector-icons/AntDesign'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable, Alert } from 'react-native'
import type { GestureResponderEvent } from 'react-native/Libraries/Types/CoreEventTypes'

import { listItemClasses } from '../../global/styles/list-item-common-styles'
import { clearUserStoredData } from '../../store/persistent-store/file-system'
import { useUsersStore } from '../../store/persistent-store/users-store'

export const UserListItem = (props: ListRenderItemInfo<string>) => {
  const { t } = useTranslation()
  const username = props.item

  const { selectUser, deleteUser } = useUsersStore()

  const removeUser = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()

      Alert.alert(
        t('alert.confirmDeleteUser.title', { username }),
        t('alert.confirmDeleteUser.text'),
        [
          { text: t('action.cancel'), style: 'cancel' },
          {
            text: t('action.confirm'),
            style: 'default',
            onPress: async () => {
              await clearUserStoredData(username)
              deleteUser(username)
            },
          },
        ],
        { cancelable: true },
      )
    },
    [username, deleteUser, t],
  )

  return (
    <Pressable className={listItemClasses.plaque} onPress={() => selectUser(username)}>
      <Text className="w-[90%]">{username}</Text>
      <AntDesign name="close-circle" size={24} onPress={removeUser} />
    </Pressable>
  )
}
