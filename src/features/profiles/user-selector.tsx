import Ionicons from '@expo/vector-icons/Ionicons'
import { useForm } from '@tanstack/react-form'
import { Stack, useRouter } from 'expo-router'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, FlatList, type ListRenderItemInfo, Pressable } from 'react-native'

import { UserListItem } from './user-list-item'

import { ActionButton } from '@/components/action-button'
import { Input } from '@/components/forms/input'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { userFormSchema } from '@/global/schemas'
import { USERS } from '@/store/keys'
import { useUsersStore } from '@/store/persistent-store/users-store'

export const UserSelector = () => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const router = useRouter()
  const { [USERS]: users, addUser } = useUsersStore()

  const form = useForm({
    defaultValues: {
      newUser: '',
    },
  })

  const addNewUser = useCallback(() => {
    const formValues = form.state.values
    const result = userFormSchema.safeParse(formValues)

    if (!result.success) {
      alert(t('alert.fillRequired'))
      return
    }

    const newUser = result.data.newUser.trim()

    if (!newUser) {
      alert(t('alert.fillRequired'))
      return
    }

    if (users[newUser] !== undefined) {
      alert(t('alert.userExists', { newUser }))
      return
    }

    if (addUser(newUser)) form.reset()
  }, [users, form, addUser, t])

  return (
    <>
      <Stack.Screen
        options={{
          title: t('header.userSelect'),
          headerTitleStyle: { fontSize: 16 },
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('header.settings')}
              className="h-11 w-11 items-center justify-center"
              onPress={() => router.push('/settings')}
            >
              <Ionicons name="settings-outline" color={colors.header.foreground} size={24} />
            </Pressable>
          ),
        }}
      />

      <Input form={form} name="newUser" className="mt-5" label={t('label.newUser')} inputMode="text" required />
      <View className="mt-3">
        <ActionButton title={t('action.add')} onPress={addNewUser} />
      </View>

      <View className="pb-[110px]">
        <FlatList data={Object.keys(users).sort()} renderItem={(props: ListRenderItemInfo<string>) => <UserListItem {...props} />} />
      </View>
    </>
  )
}
