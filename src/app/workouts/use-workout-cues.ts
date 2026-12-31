import { useEffect } from 'react'
import { NativeModules } from 'react-native'

import { pendingCues, scheduleCue } from './cues'

import { useAppSettings } from '@/store/app-settings'
import { useSessionsStore } from '@/store/sessions-store'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

export function useWorkoutCues(ready: boolean) {
  const enabled = useAppSettings((s) => s.settings.audibleCues)
  const id = useUsersStore(getActiveProfileId)
  const sessions = useSessionsStore((s) => s.sessions)
  useEffect(() => {
    if (!enabled || !id || !ready || !NativeModules.WorkoutCues) return
    const cancel = pendingCues(sessions, Date.now()).map((cue) =>
      scheduleCue(cue, (upper) => {
        if (
          getActiveProfileId(useUsersStore.getState()) === id &&
          useAppSettings.getState().settings.audibleCues &&
          useSessionsStore.getState().sessions === sessions
        )
          NativeModules.WorkoutCues.play(upper)
      }),
    )
    return () => cancel.forEach((fn) => fn())
  }, [ready, id, enabled, sessions])
}
