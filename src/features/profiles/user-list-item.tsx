import AntDesign from '@expo/vector-icons/AntDesign'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable, Alert, View } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { useUsersStore } from '@/store/persistent-store/users-store'

export const UserListItem = (props: ListRenderItemInfo<string>) => {
  const { t } = useTranslation()
  const { colors } = useAppAppearance()
  const username = props.item

  const { selectUser, deleteUser } = useUsersStore()

  const removeUser = useCallback(() => {
    Alert.alert(
      t('alert.confirmDeleteUser.title', { username }),
      t('alert.confirmDeleteUser.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'destructive',
          onPress: () => deleteUser(username),
        },
      ],
      { cancelable: true },
    )
  }, [username, deleteUser, t])

  return (
    <View className="my-1 flex-row items-center overflow-hidden rounded-[14px] border border-outline-row bg-surface-menu">
      <Pressable
        accessibilityRole="button"
        className="flex-1 min-h-[60px] self-stretch justify-center p-3 active:bg-action-disabled"
        onPress={() => selectUser(username)}
      >
        <Text className="text-lg font-semibold text-content-primary">{username}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('alert.confirmDeleteUser.title', { username })}
        className="w-14 min-h-12 self-stretch items-center justify-center active:bg-action-disabled"
        onPress={removeUser}
      >
        <AntDesign name="delete" size={22} color={colors.field.required} />
      </Pressable>
    </View>
  )
}
