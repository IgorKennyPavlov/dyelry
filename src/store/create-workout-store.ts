import { t } from 'i18next'
import { produce } from 'immer'
import { create } from 'zustand'
import type { StoreApi } from 'zustand'

import { exportStoreAsync, importStoreAsync } from './file-system'
import type { TConfirmBackupImport } from './file-system'
import { getWorkoutStoreKey } from './keys'
import type { TWorkoutStore } from './keys'
import { resolveStoreFile } from './store-files'
import { getActiveProfileId, useUsersStore } from './users-store'
import { loadWorkoutFile, replaceWorkoutFile } from './workout-files'
import { encodeWorkoutCollection, reviveWorkoutCollection } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'

import { attempt } from '@/shared/attempt'

export type TWorkoutMutationOutcome = 'success' | 'failure'

type TWorkoutMutation<T> = (recipe: (draft: T) => void | false) => TWorkoutMutationOutcome

interface ILoadedWorkoutAccount {
  profileId: string
  envelope?: IWorkoutEnvelope
}

export const createWorkoutStore =
  <T>() =>
  (collection: TWorkoutStore & keyof T, initialize: (mutate: TWorkoutMutation<T>) => T) => {
    let loaded: ILoadedWorkoutAccount | undefined
    let updateLive: StoreApi<T>['setState']

    const isActive = (profileId?: string) => getActiveProfileId(useUsersStore.getState()) === profileId
    const active = () => getActiveProfileId(useUsersStore.getState())

    const useStore = create<T>()((set, get, api) => {
      updateLive = set
      const write = (update: (current: T) => T | Partial<T> | undefined, replace?: boolean): TWorkoutMutationOutcome => {
        const account = loaded

        const reject = (context: string): TWorkoutMutationOutcome => {
          alert(`${t('alert.workoutSaveFailed')}\n${context}`)
          return 'failure'
        }
        if (!account || !isActive(account.profileId) || !account.envelope) return reject(collection)
        const key = getWorkoutStoreKey(collection, account.profileId)

        const current = get()
        const next = update(current)
        if (!next || !isActive(account.profileId) || loaded !== account) return reject(key)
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

    const apply = (profileId: string, envelope: IWorkoutEnvelope) => {
      if (!isActive(profileId)) return
      const value = reviveWorkoutCollection(collection, envelope)
      loaded = { profileId, envelope }
      updateLive({ [collection]: value } as Partial<T>)
    }

    return Object.assign(useStore, {
      prepareReplacement: (expected: T, value: T[typeof collection]) => {
        const account = loaded
        if (!account?.envelope || !isActive(account.profileId) || expected !== useStore.getState()) throw Error('Workout changed')
        const envelope = encodeWorkoutCollection(collection, account.envelope, value)
        return {
          key: getWorkoutStoreKey(collection, account.profileId),
          text: JSON.stringify(envelope),
          publish: () => apply(account.profileId, envelope),
        }
      },
      load: (profileId = active()) => {
        if (!profileId || !isActive(profileId)) return
        const key = getWorkoutStoreKey(collection, profileId)
        const result = attempt(() => {
          const { envelope } = loadWorkoutFile(collection, key)
          apply(profileId, envelope)
        })
        if (!result.ok) {
          if (isActive(profileId)) {
            const sameAccount = loaded?.profileId === profileId
            loaded = { profileId }
            if (!sameAccount) updateLive({ [collection]: useStore.getInitialState()[collection] } as Partial<T>)
          }
          const { error } = result
          throw new Error(`${key}: ${error instanceof Error ? error.message : String(error)}`)
        }
      },
      importBackup: async (profileId = active(), confirm: TConfirmBackupImport) => {
        if (!profileId || !isActive(profileId)) return
        const key = getWorkoutStoreKey(collection, profileId)
        await importStoreAsync(collection, key, confirm, (envelope) => {
          if (!isActive(profileId)) return
          replaceWorkoutFile(key, envelope)
          apply(profileId, envelope)
        })
      },
      exportBackup: async (profileId = active()) => {
        if (profileId && isActive(profileId)) await exportStoreAsync(collection, getWorkoutStoreKey(collection, profileId))
      },
    })
  }
