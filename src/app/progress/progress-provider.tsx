import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState } from 'react-native'

import { summarizeMuscles } from './muscles/muscle-summary'
import { getPeriodRange, isComparisonPeriod, midnight, selectSessions, type TPeriod } from './period/period'
import type { TMetric } from './report/metric'
import { getReport } from './report/workload'

import { useExerciseDataStore } from '@/store/exercise-data-store'
import { SESSIONS, EXERCISE_DATA } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'

const useProgressState = () => {
  const { i18n } = useTranslation()
  const sessions = useSessionsStore(({ [SESSIONS]: sessions }) => sessions)
  const exerciseData = useExerciseDataStore(({ [EXERCISE_DATA]: exercises }) => exercises)
  const [period, setPeriod] = useState<TPeriod>(7)
  const [today, setToday] = useState(() => midnight(new Date()))
  useEffect(() => {
    const refresh = () => setToday(midnight(new Date()))
    const timer = setTimeout(refresh, Math.max(0, midnight(today, 1).getTime() - Date.now()))
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh()
    })
    return () => {
      clearTimeout(timer)
      subscription.remove()
    }
  }, [today])
  const range = useMemo(() => getPeriodRange(period, today), [period, today])
  const periodSessions = useMemo(() => selectSessions(sessions, range), [sessions, range])
  const report = useMemo(() => getReport(periodSessions, exerciseData, i18n.language), [periodSessions, exerciseData, i18n.language])
  const summaries = useMemo(() => summarizeMuscles(report, range), [report, range])
  const [metric, setMetric] = useState<TMetric>('sets')
  return {
    today,
    period,
    setPeriod,
    range,
    weekly: isComparisonPeriod(range),
    metric,
    setMetric,
    sessions,
    periodSessions,
    exerciseData,
    report,
    summaries,
  }
}

const ProgressContext = createContext<ReturnType<typeof useProgressState> | null>(null)

export const useProgress = () => useContext(ProgressContext)!

export const ProgressProvider = ({ children }: PropsWithChildren) => {
  const progress = useProgressState()
  return <ProgressContext.Provider value={progress}>{children}</ProgressContext.Provider>
}
