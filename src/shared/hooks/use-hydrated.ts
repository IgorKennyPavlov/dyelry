import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { attempt } from '@/shared/attempt'
import { useAppSettings, reloadSettings } from '@/store/app-settings'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA, PROGRAMS, PREFERENCES, SESSIONS, TEMPLATES } from '@/store/keys'
import { useProgramsStore } from '@/store/programs-store'
import { captureFailure, type TFailure } from '@/store/recovery'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

const workoutStores = [
  [SESSIONS, useSessionsStore],
  [TEMPLATES, useTemplatesStore],
  [PROGRAMS, useProgramsStore],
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
  const [issues, setIssues] = useState<TFailure[]>([])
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

    const errors: string[] = []
    const failed: TFailure[] = []
    if (useAppSettings.getState().failed) errors.push(i18n.t('alert.settingsFailed'))
    if (profileId) {
      if (!useUsersStore.getState().targets) {
        const issue = captureFailure(profileId, PREFERENCES)
        if (issue) failed.push(issue)
        else errors.push(i18n.t('alert.preferencesFailed'))
      }
      workoutStores.forEach(([collection, store]) => {
        const result = attempt(() => store.load(profileId))
        if (result.ok) return
        const issue = captureFailure(profileId, collection)
        if (issue) failed.push(issue)
        else errors.push(String(result.error))
      })
    }
    setIssues(failed)
    setLoaded({ profileId, startup })

    if (errors.length) {
      const t = i18n.t
      Alert.alert(t('alert.workoutLoadFailed'), errors.join('\n\n'), [
        { text: t('action.cancel'), style: 'cancel' },
        { text: t('action.retry'), onPress: retry },
      ])
    }
  }, [startup, profileId, retry, i18n])

  return {
    issues,
    dismiss: () => setIssues([]),
    hydrated: !!loaded && loaded.startup === startup && loaded.profileId === profileId,
    usersError: startup?.usersError,
    retry,
  }
}
