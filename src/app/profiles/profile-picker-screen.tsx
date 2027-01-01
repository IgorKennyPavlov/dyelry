import { useForm } from '@tanstack/react-form'
import { useCallback, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { View, FlatList, type ListRenderItemInfo, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { UserListItem } from './user-list-item'

import { useRootNavigation } from '@/app/use-root-navigation'
import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { Input } from '@/shared/components/forms/input'
import { userFormSchema } from '@/shared/schemas'
import type { TProfile } from '@/store/users-json'
import { useUsersStore } from '@/store/users-store'

export const ProfilePickerScreen = () => {
  const { t } = useTranslation()
  const { bottom } = useSafeAreaInsets()
  const navigation = useRootNavigation()
  const { profiles: users, addUser } = useUsersStore()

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

    if (users.some((p) => p.name === newUser)) {
      alert(t('alert.userExists', { newUser }))
      return
    }

    if (addUser(newUser)) form.reset()
  }, [users, form, addUser, t])

  useLayoutEffect(() => {
    navigation.setOptions({
      title: t('header.userSelect'),
      headerTitleStyle: { fontSize: 20 },
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('header.settings')}
          className="h-[48px] w-[48px] active:opacity-60 items-center justify-center"
          onPress={() => navigation.navigate('Settings')}
        >
          <ActionIcon name="settings" className="!text-header-foreground" size={24} />
        </Pressable>
      ),
    })
  }, [navigation, t])

  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerClassName="px-4"
      contentContainerStyle={{ paddingBottom: bottom + 16 }}
      ListHeaderComponent={
        <View className="gap-3 pb-4">
          <Input form={form} name="newUser" className="mt-5" label={t('label.newUser')} inputMode="text" required />

          <ActionButton rounded icon="add" title={t('action.addProfile')} onPress={addNewUser} />
        </View>
      }
      keyExtractor={(p) => p.id}
      data={[...users].sort((a, b) => a.name.localeCompare(b.name))}
      renderItem={(props: ListRenderItemInfo<TProfile>) => <UserListItem {...props} />}
    />
  )
}
