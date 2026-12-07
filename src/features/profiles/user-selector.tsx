import { useForm } from '@tanstack/react-form'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Button, FlatList, type ListRenderItemInfo, Text } from 'react-native'

import { UserListItem } from './user-list-item'

import { Input } from '@/components/forms/input'
import { LangSelector } from '@/components/i18n/lang-selector'
import { userFormSchema } from '@/global/schemas'
import { USERS } from '@/store/keys'
import { useUsersStore } from '@/store/persistent-store/users-store'

export const UserSelector = () => {
  const { t } = useTranslation()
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
      <View className="flex-row justify-between items-center h-16 bg-header-surface px-3">
        <Text className="text-header-foreground text-base">{t('header.userSelect')}</Text>
        <LangSelector />
      </View>

      <Input form={form} name="newUser" className="mt-5" label={t('label.newUser')} inputMode="text" required />
      <View className="mt-3">
        <Button title={t('action.add')} onPress={addNewUser} />
      </View>

      <View className="pb-[110px]">
        <FlatList data={Object.keys(users).sort()} renderItem={(props: ListRenderItemInfo<string>) => <UserListItem {...props} />} />
      </View>
    </>
  )
}
