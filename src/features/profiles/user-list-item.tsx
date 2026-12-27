import AntDesign from '@expo/vector-icons/AntDesign'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable, View } from 'react-native'

import { DestructiveDialog } from '@/components/destructive-dialog'
import { useUsersStore } from '@/store/persistent-store/users-store'

export const UserListItem = (props: ListRenderItemInfo<string>) => {
  const { t } = useTranslation()
  const username = props.item

  const { selectUser, deleteUser } = useUsersStore()

  const [confirming, setConfirming] = useState(false)
  const title = t('alert.confirmDeleteUser.title', { username })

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
        accessibilityLabel={title}
        className="w-[56px] min-h-[48px] self-stretch items-center justify-center active:bg-action-disabled"
        onPress={() => setConfirming(true)}
      >
        <AntDesign name="delete" size={22} className="!text-action-danger" />
      </Pressable>
      {confirming && (
        <DestructiveDialog
          title={title}
          message={t('alert.confirmDeleteUser.text')}
          action={t('action.delete')}
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false)
            deleteUser(username)
          }}
        />
      )}
    </View>
  )
}
