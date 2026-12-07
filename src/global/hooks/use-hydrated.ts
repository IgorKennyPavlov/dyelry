import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { EXERCISE_DATA, getWorkoutStoreKey, SESSIONS, TEMPLATES, USERS } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { relocateLegacyStores } from '@/store/persistent-store/store-files'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

const workoutStores = [
  [SESSIONS, useSessionsStore],
  [TEMPLATES, useTemplatesStore],
  [EXERCISE_DATA, useExerciseDataStore],
] as const

interface IStartup {
  usersError?: string
  relocationErrors: Map<string, string>
}

export const useHydrated = () => {
  const { i18n } = useTranslation()
  const [startup, setStartup] = useState<IStartup>()
  const [loaded, setLoaded] = useState<{ username?: string; startup: IStartup }>()
  const reportedStartup = useRef<IStartup>(undefined)
  const username = useUsersStore(getActiveUsername)

  const retry = useCallback(() => {
    let usersError: string | undefined
    try {
      useUsersStore.getState().load()
    } catch (error) {
      usersError = error instanceof Error ? error.message : String(error)
    }

    const active = getActiveUsername(useUsersStore.getState())
    // The user index and selected workout stores resolve their own files as part of loading.
    const excluded = usersError ? [USERS] : [USERS, ...workoutStores.map(([collection]) => getWorkoutStoreKey(collection, active))]
    setStartup({ usersError, relocationErrors: relocateLegacyStores(excluded) })
  }, [])

  useEffect(() => {
    retry()
  }, [retry])

  useEffect(() => {
    if (!startup || startup.usersError) return

    const errors = new Map(startup === reportedStartup.current ? undefined : startup.relocationErrors)
    reportedStartup.current = startup
    for (const [collection, store] of workoutStores) {
      const key = getWorkoutStoreKey(collection, username)
      try {
        store.load(username)
        errors.delete(key)
      } catch (error) {
        errors.set(key, error instanceof Error ? error.message : String(error))
      }
    }
    setLoaded({ username, startup })

    if (errors.size) {
      const t = i18n.t
      Alert.alert(t('alert.workoutLoadFailed'), [...errors.values()].join('\n\n'), [
        { text: t('action.cancel'), style: 'cancel' },
        { text: t('action.retry'), onPress: retry },
      ])
    }
  }, [startup, username, retry, i18n])

  return { hydrated: !!loaded && loaded.startup === startup && loaded.username === username, usersError: startup?.usersError, retry }
}
