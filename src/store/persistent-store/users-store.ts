import { produce } from 'immer'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { StateStorage } from 'zustand/middleware/persist'

import { fileSystemStorage } from './file-system'
import { USERS } from '../keys'

type TUsers = Record<string, boolean>

interface IUsersStore {
  [USERS]: TUsers
  addUser: (name: string) => void
  selectUser: (name: string) => void
  deleteUser: (name: string) => void
  signOut: () => void
}

export const useUsersStore = create<IUsersStore>()(
  persist(
    (set) => ({
      [USERS]: {} as TUsers,
      addUser: (name) =>
        set(
          produce((state: IUsersStore) => {
            state[USERS][name] = false
          }),
        ),
      selectUser: (name) =>
        set(
          produce((state: IUsersStore) => {
            Object.keys(state[USERS]).forEach((key) => (state[USERS][key] = false))
            state[USERS][name] = true
          }),
        ),
      deleteUser: (name) =>
        set(
          produce((state: IUsersStore) => {
            delete state[USERS][name]
          }),
        ),
      signOut: () =>
        set(
          produce((state: IUsersStore) => {
            Object.keys(state[USERS]).forEach((key) => (state[USERS][key] = false))
          }),
        ),
    }),
    {
      name: USERS,
      skipHydration: true,
      storage: createJSONStorage(() => fileSystemStorage as StateStorage),
    },
  ),
)

export const getActiveUsername = (state: IUsersStore) => Object.keys(state[USERS]).find((name) => state[USERS][name])
