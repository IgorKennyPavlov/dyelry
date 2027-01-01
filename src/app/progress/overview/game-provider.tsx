import { useIsFocused } from '@react-navigation/native'
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState } from 'react-native'

import { medalChanges } from './medals'
import { Recap } from './recap'
import { calculate, due, snapshotSchema, type TSnapshot } from './refresh'
import { calendarDay } from '../period/period'
import { useProgress } from '../progress-provider'

import { attempt, attemptAsync } from '@/shared/attempt'
import { useAppSettings } from '@/store/app-settings'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useSessionsStore } from '@/store/sessions-store'
import { replaceStoreFile, resolveStoreFile } from '@/store/store-files'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

export const useEnabled = () => useAppSettings((s) => !!s.settings.gamification)
const active = () => getActiveProfileId(useUsersStore.getState())
const key = (id: string) => id + '/progress'

const read = (id: string) => {
  const file = resolveStoreFile(key(id))
  return file.exists ? snapshotSchema.parse(JSON.parse(file.textSync())) : undefined
}

type TRecap = ReturnType<typeof medalChanges>
const useGameState = (owner: string) => {
  const { t } = useTranslation()
  const { sessions, exerciseData, today } = useProgress()
  const [snapshot, setSnapshot] = useState<TSnapshot>()
  const [verified, setVerified] = useState<Awaited<ReturnType<typeof calculate>>>()
  const [busy, setBusy] = useState(false)
  const [recap, setRecap] = useState<TRecap>()
  const [error, setError] = useState(false)
  const [opened, setOpened] = useState(false)
  const locked = useRef(false)
  const enabled = useEnabled()
  const focused = useIsFocused()
  const schedule = useAppSettings((s) => s.settings.refresh)
  const running = enabled && sessions.some((s) => s.exercises?.some((e) => e.sets?.some((set) => !!set.start && !set.end && !set.planned)))
  const date = calendarDay(today)

  useEffect(() => {
    if (!enabled || opened || !owner) return
    const loaded = attempt(() => read(owner))
    if (loaded.ok) setSnapshot(loaded.value)
    setError(!loaded.ok)
    setOpened(true)
  }, [enabled, opened, owner])

  useEffect(() => {
    setVerified(undefined)
    setRecap(undefined)
  }, [sessions, exerciseData, enabled])

  const refresh = useCallback(async () => {
    if (locked.current || running || !owner) return
    locked.current = true
    setBusy(true)

    const valid = () =>
      active() === owner &&
      !!useAppSettings.getState().settings.gamification &&
      useSessionsStore.readyFor(owner) &&
      useExerciseDataStore.readyFor(owner) &&
      useSessionsStore.getState().sessions === sessions &&
      useExerciseDataStore.getState().exerciseData === exerciseData

    const result = await attemptAsync(async () => {
      const calculated = await calculate(sessions, exerciseData, date, valid)
      if (!valid()) throw Error('Progress inputs changed')
      replaceStoreFile(key(owner), JSON.stringify(calculated.snapshot))
      return calculated
    })

    setBusy(false)
    locked.current = false
    if (!result.ok) {
      if (active() === owner) setError(true)
      return
    }

    const next = result.value
    setError(false)
    setVerified(next)
    setSnapshot(next.snapshot)
    const changes = medalChanges(snapshot?.medals ?? [], next.snapshot.medals)
    if (changes.gained.length || changes.lost.length) setRecap(changes)
  }, [owner, running, sessions, exerciseData, date, snapshot])

  useEffect(() => {
    if (enabled && focused && opened && !running && !error && due(schedule, snapshot?.checked, date) && AppState.currentState === 'active') refresh()
  }, [enabled, focused, opened, running, error, schedule, snapshot, date, refresh])

  const status = running ? t('game.wait') : error ? t('game.error') : snapshot ? undefined : t('game.first')
  return {
    snapshot,
    verified,
    refresh,
    disabled: busy || running || !opened,
    busy,
    status,
    recap: enabled && focused && !running ? recap : undefined,
    close: () => setRecap(undefined),
  }
}

const Context = createContext<ReturnType<typeof useGameState> | null>(null)
export const useGame = () => useContext(Context)!

interface IProfileProps extends PropsWithChildren {
  owner: string
}

export const GameProvider = ({ children, owner }: IProfileProps) => {
  const game = useGameState(owner)
  return (
    <Context.Provider value={game}>
      {children}
      {game.recap && <Recap changes={game.recap} close={game.close} />}
    </Context.Provider>
  )
}
