import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { attempt } from '@/shared/attempt'
import { useAppSettings, reloadSettings } from '@/store/app-settings'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA, getWorkoutStoreKey, SESSIONS, TEMPLATES } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

const workoutStores = [
  [SESSIONS, useSessionsStore],
  [TEMPLATES, useTemplatesStore],
  [EXERCISE_DATA, useExerciseDataStore],
] as const

interface IStartup {
  usersError?: string
}

interface ILoadedStartup {
  profileId?: string
  startup: IStartup
}

export const useHydrated = () => {
  const { i18n } = useTranslation()
  const [startup, setStartup] = useState<IStartup>()
  const [loaded, setLoaded] = useState<ILoadedStartup>()
  const profileId = useUsersStore(getActiveProfileId)

  const retry = useCallback(() => {
    if (useAppSettings.getState().failed) reloadSettings()
    const users = attempt(() => useUsersStore.getState().load())
    const usersError = users.ok ? undefined : users.error instanceof Error ? users.error.message : String(users.error)
    setStartup({ usersError })
  }, [])

  useEffect(() => {
    retry()
  }, [retry])

  useEffect(() => {
    if (!startup || startup.usersError) return

    const errors = new Map<string, string>()
    if (useAppSettings.getState().failed) errors.set('settings', i18n.t('alert.settingsFailed'))
    if (profileId && !useUsersStore.getState().targets) errors.set('preferences', i18n.t('alert.preferencesFailed'))
    if (profileId)
      workoutStores.forEach(([collection, store]) => {
        const key = getWorkoutStoreKey(collection, profileId)
        const result = attempt(() => store.load(profileId))
        if (result.ok) {
          errors.delete(key)
        } else {
          const { error } = result
          errors.set(key, error instanceof Error ? error.message : String(error))
        }
      })
    setLoaded({ profileId, startup })

    if (errors.size) {
      const t = i18n.t
      Alert.alert(t('alert.workoutLoadFailed'), [...errors.values()].join('\n\n'), [
        { text: t('action.cancel'), style: 'cancel' },
        { text: t('action.retry'), onPress: retry },
      ])
    }
  }, [startup, profileId, retry, i18n])

  return { hydrated: !!loaded && loaded.startup === startup && loaded.profileId === profileId, usersError: startup?.usersError, retry }
}
