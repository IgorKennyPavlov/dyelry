import { useFocusEffect } from 'expo-router'
import { useState, useCallback, useMemo, useEffect } from 'react'

import { USERS, SESSIONS, TEMPLATES, EXERCISE_DATA } from '../../store/keys'
import { useExerciseDataStore } from '../../store/persistent-store/exercise-data-store'
import { useSessionsStore } from '../../store/persistent-store/sessions-store'
import { useTemplatesStore } from '../../store/persistent-store/templates-store'
import { useUsersStore } from '../../store/persistent-store/users-store'

export const useHydrated = () => {
  const [hydrated, setHydrated] = useState(false)

  const { [USERS]: users } = useUsersStore()

  const activeUser = useMemo(() => Object.keys(users).find((key) => users[key]), [users])

  const rehydrateAll = useCallback(() => {
    Promise.allSettled([
      useSessionsStore.persist.rehydrate(),
      useTemplatesStore.persist.rehydrate(),
      useExerciseDataStore.persist.rehydrate(),
      useUsersStore.persist.rehydrate(),
    ]).then(() => setHydrated(true))

    setHydrated(
      useSessionsStore.persist.hasHydrated() &&
        useTemplatesStore.persist.hasHydrated() &&
        useTemplatesStore.persist.hasHydrated() &&
        useUsersStore.persist.hasHydrated(),
    )
  }, [])

  useEffect(() => {
    const postfix = activeUser ? `-${activeUser.replaceAll(' ', '_')}` : ''
    useSessionsStore.persist.setOptions({ name: SESSIONS + postfix })
    useTemplatesStore.persist.setOptions({ name: TEMPLATES + postfix })
    useExerciseDataStore.persist.setOptions({ name: EXERCISE_DATA + postfix })

    rehydrateAll()
  }, [activeUser, rehydrateAll])

  useFocusEffect(rehydrateAll)

  return hydrated
}
