import { t } from 'i18next'
import { produce } from 'immer'
import { create } from 'zustand'

import { recoverProfileDeletion, replaceStoreFile, resolveStoreFile, saveUserIndex } from './store-files'
import { decodeIndex, encodeUsers } from './users-json'
import type { TUsers } from './users-json'
import { readTargets, updateTargets } from './weekly-targets'
import type { TTargets } from './weekly-targets'
import { USERS } from '../keys'

import { attempt } from '@/global/attempt'

interface IUsersStore {
  [USERS]: TUsers
  targets: TTargets | null
  saveTargets: (owner: string, original: TTargets, next: TTargets) => boolean
  load: () => void
  addUser: (name: string) => boolean
  selectUser: (name: string) => void
  deleteUser: (name: string) => void
  signOut: () => void
}

export const useUsersStore = create<IUsersStore>()((set, get) => {
  let loaded = false
  let preferences: unknown

  const publish = (users: TUsers) => {
    const owner = activeName(users)
    set({ [USERS]: users, targets: owner ? readTargets(preferences, owner) : null })
  }

  const save = (edit: (users: TUsers) => void, deleteName?: string) => {
    const saved = attempt(() => {
      if (!loaded) throw new Error(t('alert.usersLoadFailed'))
      const current = get()[USERS]
      const users = produce(current, edit)
      if (current === users) return

      const next = deleteName ? updateTargets(preferences, deleteName) : preferences
      saveUserIndex(users, deleteName, next)
      preferences = next
      publish(users)
    })
    if (saved.ok) return true

    const message = deleteName === undefined ? t('alert.usersSaveFailed') : t('alert.deleteUserFailed', { username: deleteName })
    alert(`${message}\n${String(saved.error)}`)
    return false
  }

  return {
    [USERS]: {},
    targets: null,
    saveTargets: (owner, original, next) => {
      const state = get()
      if (!loaded || owner !== getActiveUsername(state) || original !== state.targets) return false
      return attempt(() => {
        const updated = updateTargets(preferences, owner, next)
        saveUserIndex(state.users, undefined, updated)
        preferences = updated
        publish(state.users)
      }).ok
    },
    load: () => {
      loaded = false
      recoverProfileDeletion()
      const file = resolveStoreFile(USERS)
      const { users, weeklyTargets } = file.exists ? decodeIndex(file.textSync()) : { users: {}, weeklyTargets: undefined }
      preferences = weeklyTargets
      if (!file.exists) replaceStoreFile(USERS, encodeUsers(users))
      loaded = true
      publish(users)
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

const activeName = (users: TUsers) => Object.keys(users).find((name) => users[name])
export const getActiveUsername = (state: IUsersStore) => activeName(state[USERS])
