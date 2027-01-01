import { setAudioModeAsync, useAudioPlayer } from 'expo-audio'
import { useEffect, useState } from 'react'

import { pendingCues, scheduleCue } from './cues'

import { attemptAsync } from '@/shared/attempt'
import { useAppSettings } from '@/store/app-settings'
import { useSessionsStore } from '@/store/sessions-store'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

export const WorkoutCues = () => {
  const single = useAudioPlayer(require('./sounds/cowbell.wav'))
  const double = useAudioPlayer(require('./sounds/cowbell-double.wav'))
  const [ready, setReady] = useState(false)
  const id = useUsersStore(getActiveProfileId)
  const sessions = useSessionsStore((s) => s.sessions)

  useEffect(() => {
    attemptAsync(() => setAudioModeAsync({ interruptionMode: 'mixWithOthers' })).then((result) => setReady(result.ok))
  }, [])

  useEffect(() => {
    if (!ready || !id) return

    let cancelled = false
    const current = () =>
      !cancelled &&
      getActiveProfileId(useUsersStore.getState()) === id &&
      useAppSettings.getState().settings.audibleCues &&
      useSessionsStore.getState().sessions === sessions

    const play = (upper: boolean) => {
      if (!current()) return

      const player = upper ? double : single
      attemptAsync(async () => {
        await player.seekTo(0)
        if (current()) player.play()
      })
    }

    const timers = pendingCues(sessions, Date.now()).map((cue) => scheduleCue(cue, play))

    return () => {
      cancelled = true
      timers.forEach((cancel) => cancel())
    }
  }, [ready, id, sessions, single, double])

  return null
}
