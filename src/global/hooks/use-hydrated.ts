import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { useExerciseDataStore } from '../../store/persistent-store/exercise-data-store'
import { useSessionsStore } from '../../store/persistent-store/sessions-store'
import { useTemplatesStore } from '../../store/persistent-store/templates-store'
import { getActiveUsername, useUsersStore } from '../../store/persistent-store/users-store'

const workoutStores = [useSessionsStore, useTemplatesStore, useExerciseDataStore]

export const useHydrated = () => {
  const { t } = useTranslation()
  const [usersHydrated, setUsersHydrated] = useState(false)
  const [loaded, setLoaded] = useState<{ username?: string }>()
  const username = useUsersStore(getActiveUsername)

  useEffect(() => {
    let mounted = true
    Promise.resolve(useUsersStore.persist.rehydrate()).then(() => {
      if (mounted) setUsersHydrated(true)
    })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!usersHydrated) return

    const errors: string[] = []
    for (const store of workoutStores) {
      try {
        store.load(username)
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error))
      }
    }
    setLoaded({ username })

    if (errors.length) Alert.alert(t('alert.workoutLoadFailed'), errors.join('\n\n'))
  }, [usersHydrated, username, t])

  return usersHydrated && !!loaded && loaded.username === username
}
