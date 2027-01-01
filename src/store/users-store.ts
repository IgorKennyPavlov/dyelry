import { uuid } from 'expo'
import { t } from 'i18next'
import { create } from 'zustand'

import { USERS } from './keys'
import { resolveStoreFile, saveUserIndex } from './store-files'
import { profileIndex, type TProfileIndex } from './users-json'

import { attempt } from '@/shared/attempt'

interface IUsersStore extends TProfileIndex {
  load: () => void
  addUser: (name: string) => boolean
  selectUser: (id: string) => void
  deleteUser: (id: string) => void
  signOut: () => void
}
export const getActiveProfileId = (state: IUsersStore) => state.activeId ?? undefined
export const getActiveUsername = (state: IUsersStore) => state.profiles.find((p) => p.id === state.activeId)?.name

const empty: TProfileIndex = { version: 1, profiles: [], activeId: null }
export const useUsersStore = create<IUsersStore>()((set, get) => {
  let loaded = false
  const save = (index: TProfileIndex, deleted?: string) => {
    const saved = attempt(() => {
      if (!loaded) throw Error(t('alert.usersLoadFailed'))
      saveUserIndex(index, deleted)
      set(index)
    })
    if (saved.ok) return true
    const username = get().profiles.find((p) => p.id === deleted)?.name
    const message = deleted ? t('alert.deleteUserFailed', { username }) : t('alert.usersSaveFailed')
    alert(`${message}\n${String(saved.error)}`)
    return false
  }
  return {
    ...empty,
    load: () => {
      loaded = false
      const file = resolveStoreFile(USERS)
      const index = file.exists ? profileIndex.parse(JSON.parse(file.textSync())) : empty
      loaded = true
      set(index)
    },
    addUser: (name) => save({ version: 1, profiles: [...get().profiles, { id: uuid.v4(), name }], activeId: get().activeId }),
    selectUser: (id) => save({ version: 1, profiles: get().profiles, activeId: id }),
    deleteUser: (id) => {
      const { profiles, activeId } = get()
      if (profiles.some((p) => p.id === id))
        save({ version: 1, profiles: profiles.filter((p) => p.id !== id), activeId: id === activeId ? null : activeId }, id)
    },
    signOut: () => save({ version: 1, profiles: get().profiles, activeId: null }),
  }
})
