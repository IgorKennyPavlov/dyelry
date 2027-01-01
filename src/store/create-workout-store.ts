import { t } from 'i18next'
import { produce } from 'immer'
import { create } from 'zustand'

import { getWorkoutStoreKey } from './keys'
import type { TWorkoutStore } from './keys'
import { resolveStoreFile } from './store-files'
import { getActiveProfileId, useUsersStore } from './users-store'
import { loadWorkoutFile, replaceWorkoutFile } from './workout-files'
import { encodeWorkoutCollection, reviveWorkoutCollection } from './workout-json'
import type { IWorkoutEnvelope } from './workout-json'

import { attempt } from '@/shared/attempt'

export type TWorkoutMutationOutcome = 'success' | 'failure'

type TRecipe<T> = (draft: T) => void | false
type TWorkoutMutation<T> = (recipe: TRecipe<T>) => TWorkoutMutationOutcome
type TUpdate<T> = (current: T) => T | Partial<T> | undefined

interface ILoadedWorkoutAccount {
  profileId: string
  envelope?: IWorkoutEnvelope
}

const activeProfile = () => getActiveProfileId(useUsersStore.getState())

export const createWorkoutStore = <T>(collection: TWorkoutStore & keyof T, initialize: (mutate: TWorkoutMutation<T>) => T) => {
  let loaded: ILoadedWorkoutAccount | undefined

  const useStore = create<T>()(() => initialize((recipe) => write((current) => applyRecipe(current, recipe))))
  const updateLive = useStore.setState

  const write = (update: TUpdate<T>, replace?: boolean): TWorkoutMutationOutcome => {
    const account = loaded
    if (!account?.envelope || account.profileId !== activeProfile()) return rejectWrite(collection)

    const key = getWorkoutStoreKey(collection, account.profileId)
    const current = useStore.getState()
    const next = update(current)

    if (!next || account.profileId !== activeProfile() || loaded !== account) return rejectWrite(key)
    if (Object.is(current, next)) return 'success'
    if (!Object.hasOwn(next, collection)) return rejectWrite(key)

    const saved = saveCollection(collection, key, account.envelope, next[collection])
    if (!saved.ok) return rejectWrite(`${key}: ${String(saved.error)}`)

    account.envelope = saved.value
    if (replace) updateLive(next as T, true)
    else updateLive(next)

    return 'success'
  }

  useStore.setState = (update, replace) => {
    write(typeof update === 'function' ? (update as TUpdate<T>) : () => update, replace)
  }

  const prepareImport = (profileId: string, envelope: IWorkoutEnvelope) => {
    const value = reviveWorkoutCollection(collection, envelope)

    return () => {
      if (profileId !== activeProfile()) return

      loaded = { profileId, envelope }
      updateLive({ [collection]: value } as Partial<T>)
    }
  }

  const prepareReplacement = (expected: T, value: T[typeof collection]) => {
    const account = loaded
    if (!account?.envelope || account.profileId !== activeProfile() || expected !== useStore.getState()) throw Error('Workout changed')

    const envelope = encodeWorkoutCollection(collection, account.envelope, value)
    return {
      key: getWorkoutStoreKey(collection, account.profileId),
      text: JSON.stringify(envelope),
      publish: prepareImport(account.profileId, envelope),
    }
  }

  const invalidateProfile = (profileId: string) => {
    if (profileId !== activeProfile()) return

    const sameAccount = loaded?.profileId === profileId
    loaded = { profileId }
    if (!sameAccount) updateLive({ [collection]: useStore.getInitialState()[collection] } as Partial<T>)
  }

  const load = (profileId = activeProfile()) => {
    if (!profileId || profileId !== activeProfile()) return

    const key = getWorkoutStoreKey(collection, profileId)
    const result = attempt(() => {
      const envelope = loadWorkoutFile(collection, key)
      prepareImport(profileId, envelope)()
    })
    if (result.ok) return

    invalidateProfile(profileId)
    const { error } = result
    throw new Error(`${key}: ${error instanceof Error ? error.message : String(error)}`)
  }

  const readyFor = (id: string) => loaded?.profileId === id && !!loaded.envelope
  return Object.assign(useStore, { readyFor, prepareImport, prepareReplacement, load })
}

const rejectWrite = (context: string): TWorkoutMutationOutcome => {
  alert(`${t('alert.workoutSaveFailed')}\n${context}`)
  return 'failure'
}

const applyRecipe = <T>(current: T, recipe: TRecipe<T>) => {
  let valid = true
  const next = produce(current, (draft) => {
    valid = recipe(draft as T) !== false
  })
  return valid ? next : undefined
}

const saveCollection = (collection: TWorkoutStore, key: string, previous: IWorkoutEnvelope, value: unknown) =>
  attempt(() => {
    const envelope = encodeWorkoutCollection(collection, previous, value)
    resolveStoreFile(key)
    replaceWorkoutFile(key, envelope)
    return envelope
  })
