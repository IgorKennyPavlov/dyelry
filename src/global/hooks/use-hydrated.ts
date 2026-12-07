import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { attempt } from '@/global/attempt'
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

interface ILoadedStartup {
  username?: string
  startup: IStartup
}

export const useHydrated = () => {
  const { i18n } = useTranslation()
  const [startup, setStartup] = useState<IStartup>()
  const [loaded, setLoaded] = useState<ILoadedStartup>()
  const reportedStartup = useRef<IStartup>(undefined)
  const username = useUsersStore(getActiveUsername)

  const retry = useCallback(() => {
    const users = attempt(() => useUsersStore.getState().load())
    const usersError = users.ok ? undefined : users.error instanceof Error ? users.error.message : String(users.error)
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
    workoutStores.forEach(([collection, store]) => {
      const key = getWorkoutStoreKey(collection, username)
      const result = attempt(() => store.load(username))
      if (result.ok) {
        errors.delete(key)
      } else {
        const { error } = result
        errors.set(key, error instanceof Error ? error.message : String(error))
      }
    })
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
