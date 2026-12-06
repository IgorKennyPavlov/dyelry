import { t } from 'i18next'
import { create } from 'zustand'
import type { StateCreator, StoreApi } from 'zustand'

import { exportStoreAsync, importStoreAsync } from './file-system'
import type { TConfirmBackupImport } from './file-system'
import { resolveStoreFile } from './store-files'
import { getActiveUsername, useUsersStore } from './users-store'
import { loadWorkoutFile, replaceWorkoutFile } from './workout-files'
import { encodeWorkoutCollection, reviveWorkoutCollection } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'
import { getWorkoutStoreKey, USERS } from '../keys'
import type { TWorkoutStore } from '../keys'

export const createWorkoutStore =
  <T>() =>
  (collection: TWorkoutStore & keyof T, initialize: StateCreator<T>) => {
    let loaded: { username: string | undefined; envelope?: IWorkoutEnvelope } | undefined
    let updateLive: StoreApi<T>['setState']

    const isActive = (username?: string) => getActiveUsername(useUsersStore.getState()) === username
    const accountExists = (username?: string) => username === undefined || Object.hasOwn(useUsersStore.getState()[USERS], username)

    const useStore = create<T>()((set, get, api) => {
      updateLive = set
      const write: typeof set = (update, replace) => {
        const account = loaded
        if (!account || !isActive(account.username)) return

        const key = getWorkoutStoreKey(collection, account.username)
        if (!account.envelope) {
          alert(`${t('alert.workoutSaveFailed')}\n${key}`)
          return
        }

        const current = get()
        const next = typeof update === 'function' ? (update as (state: T) => T | Partial<T>)(current) : update
        if (Object.is(current, next) || !Object.hasOwn(next, collection) || !isActive(account.username) || loaded !== account) return

        try {
          const envelope = encodeWorkoutCollection(collection, account.envelope, next[collection])
          resolveStoreFile(key)
          replaceWorkoutFile(key, envelope)
          account.envelope = envelope
        } catch (error) {
          alert(`${t('alert.workoutSaveFailed')}\n${key}: ${String(error)}`)
          return
        }

        if (replace) {
          set(next as T, true)
        } else {
          set(next)
        }
      }

      api.setState = write
      return initialize(write, get, api)
    })

    const apply = (username: string | undefined, envelope: IWorkoutEnvelope) => {
      if (!isActive(username)) return
      const value = reviveWorkoutCollection(collection, envelope)
      loaded = { username, envelope }
      updateLive({ [collection]: value } as Partial<T>)
    }

    return Object.assign(useStore, {
      load: (username?: string) => {
        if (!isActive(username)) return
        const key = getWorkoutStoreKey(collection, username)
        try {
          const { envelope } = loadWorkoutFile(collection, key)
          apply(username, envelope)
        } catch (error) {
          if (isActive(username)) {
            const sameAccount = loaded?.username === username
            loaded = { username }
            if (!sameAccount) updateLive({ [collection]: useStore.getInitialState()[collection] } as Partial<T>)
          }
          throw new Error(`${key}: ${error instanceof Error ? error.message : String(error)}`)
        }
      },
      importBackup: (username: string | undefined, confirm: TConfirmBackupImport) => {
        const key = getWorkoutStoreKey(collection, username)
        let profileExists = accountExists(username)
        const unsubscribe = useUsersStore.subscribe(() => {
          profileExists &&= accountExists(username)
        })
        return importStoreAsync(collection, key, confirm, (envelope) => {
          if (!profileExists) return
          replaceWorkoutFile(key, envelope)
          apply(username, envelope)
        }).finally(unsubscribe)
      },
      exportBackup: (username?: string) => exportStoreAsync(collection, getWorkoutStoreKey(collection, username)),
    })
  }
