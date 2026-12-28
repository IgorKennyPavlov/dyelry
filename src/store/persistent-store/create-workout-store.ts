import { t } from 'i18next'
import { produce } from 'immer'
import { create } from 'zustand'
import type { StoreApi } from 'zustand'

import { exportStoreAsync, importStoreAsync } from './file-system'
import type { TConfirmBackupImport } from './file-system'
import { resolveStoreFile } from './store-files'
import { getActiveUsername, useUsersStore } from './users-store'
import { loadWorkoutFile, replaceWorkoutFile } from './workout-files'
import { encodeWorkoutCollection, reviveWorkoutCollection } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'
import { getWorkoutStoreKey, USERS } from '../keys'
import type { TWorkoutStore } from '../keys'

import { attempt } from '@/global/attempt'

export type TWorkoutMutationOutcome = 'success' | 'failure'

type TWorkoutMutation<T> = (recipe: (draft: T) => void | false) => TWorkoutMutationOutcome

interface ILoadedWorkoutAccount {
  username: string | undefined
  envelope?: IWorkoutEnvelope
}

export const createWorkoutStore =
  <T>() =>
  (collection: TWorkoutStore & keyof T, initialize: (mutate: TWorkoutMutation<T>) => T) => {
    let loaded: ILoadedWorkoutAccount | undefined
    let updateLive: StoreApi<T>['setState']

    const isActive = (username?: string) => getActiveUsername(useUsersStore.getState()) === username
    const accountExists = (username?: string) => username === undefined || Object.hasOwn(useUsersStore.getState()[USERS], username)

    const useStore = create<T>()((set, get, api) => {
      updateLive = set
      const write = (update: (current: T) => T | Partial<T> | undefined, replace?: boolean): TWorkoutMutationOutcome => {
        const account = loaded
        const key = getWorkoutStoreKey(collection, account?.username)
        const reject = (context: string): TWorkoutMutationOutcome => {
          alert(`${t('alert.workoutSaveFailed')}\n${context}`)
          return 'failure'
        }
        if (!account || !isActive(account.username) || !account.envelope) return reject(key)

        const current = get()
        const next = update(current)
        if (!next || !isActive(account.username) || loaded !== account) return reject(key)
        if (Object.is(current, next)) return 'success'
        if (!Object.hasOwn(next, collection)) return reject(key)

        const previous = account.envelope
        const saved = attempt(() => {
          const envelope = encodeWorkoutCollection(collection, previous, next[collection])
          resolveStoreFile(key)
          replaceWorkoutFile(key, envelope)
          return envelope
        })
        if (!saved.ok) return reject(`${key}: ${String(saved.error)}`)
        account.envelope = saved.value

        if (replace) {
          set(next as T, true)
        } else {
          set(next)
        }
        return 'success'
      }

      api.setState = (update, replace) => {
        write(typeof update === 'function' ? (update as (state: T) => T | Partial<T>) : () => update, replace)
      }
      return initialize((recipe) =>
        write((current) => {
          let valid = true
          const next = produce(current, (draft) => {
            valid = recipe(draft as T) !== false
          })
          return valid ? next : undefined
        }),
      )
    })

    const apply = (username: string | undefined, envelope: IWorkoutEnvelope) => {
      if (!isActive(username)) return
      const value = reviveWorkoutCollection(collection, envelope)
      loaded = { username, envelope }
      updateLive({ [collection]: value } as Partial<T>)
    }

    return Object.assign(useStore, {
      prepareReplacement: (expected: T, value: T[typeof collection]) => {
        const account = loaded
        if (!account?.envelope || !isActive(account.username) || expected !== useStore.getState()) throw Error('Workout changed')
        const envelope = encodeWorkoutCollection(collection, account.envelope, value)
        return {
          key: getWorkoutStoreKey(collection, account.username),
          text: JSON.stringify(envelope),
          publish: () => apply(account.username, envelope),
        }
      },
      load: (username?: string) => {
        if (!isActive(username)) return
        const key = getWorkoutStoreKey(collection, username)
        const result = attempt(() => {
          const { envelope } = loadWorkoutFile(collection, key)
          apply(username, envelope)
        })
        if (!result.ok) {
          if (isActive(username)) {
            const sameAccount = loaded?.username === username
            loaded = { username }
            if (!sameAccount) updateLive({ [collection]: useStore.getInitialState()[collection] } as Partial<T>)
          }
          const { error } = result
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
