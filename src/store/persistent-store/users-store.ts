import { t } from 'i18next'
import { produce } from 'immer'
import { create } from 'zustand'

import { recoverProfileDeletion, replaceStoreFile, resolveStoreFile, saveUserIndex } from './store-files'
import { decodeUsers, encodeUsers } from './users-json'
import type { TUsers } from './users-json'
import { USERS } from '../keys'

import { attempt } from '@/global/attempt'

interface IUsersStore {
  [USERS]: TUsers
  load: () => void
  addUser: (name: string) => boolean
  selectUser: (name: string) => void
  deleteUser: (name: string) => void
  signOut: () => void
}

export const useUsersStore = create<IUsersStore>()((set, get) => {
  let loaded = false

  const save = (edit: (users: TUsers) => void, deleteName?: string) => {
    const saved = attempt(() => {
      if (!loaded) throw new Error(t('alert.usersLoadFailed'))
      const current = get()[USERS]
      const users = produce(current, edit)
      if (current === users) return

      saveUserIndex(users, deleteName)
      set({ [USERS]: users })
    })
    if (saved.ok) return true

    const message = deleteName === undefined ? t('alert.usersSaveFailed') : t('alert.deleteUserFailed', { username: deleteName })
    alert(`${message}\n${String(saved.error)}`)
    return false
  }

  return {
    [USERS]: {},
    load: () => {
      loaded = false
      recoverProfileDeletion()
      const file = resolveStoreFile(USERS)
      const users = file.exists ? decodeUsers(file.textSync()) : {}
      if (!file.exists) replaceStoreFile(USERS, encodeUsers(users))
      loaded = true
      set({ [USERS]: users })
    },
    addUser: (name) =>
      save((users) => {
        users[name] = false
      }),
    selectUser: (name) => {
      save((users) => {
        Object.keys(users).forEach((user) => {
          users[user] = false
        })
        users[name] = true
      })
    },
    deleteUser: (name) => {
      save((users) => {
        delete users[name]
      }, name)
    },
    signOut: () => {
      save((users) => {
        Object.keys(users).forEach((user) => {
          users[user] = false
        })
      })
    },
  }
})

export const getActiveUsername = (state: IUsersStore) => Object.keys(state[USERS]).find((name) => state[USERS][name])
