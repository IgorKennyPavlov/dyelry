import type { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useCallback, useMemo } from 'react'
import { useStore, type StoreApi } from 'zustand'

import { getLastMonday, getWeek } from './weekly-sessions'

import type { ISessionProps } from '@/shared/types'

interface IWeekState {
  date: Date
}
export const useSelectedWeek = (sessions: ISessionProps[], store: StoreApi<IWeekState>) => {
  const targetDate = useStore(store, (state) => state.date)

  const selectDate = useCallback((event: DateTimePickerEvent, date?: Date) => event.type === 'set' && date && store.setState({ date }), [store])

  const week = useMemo(() => getWeek(sessions, targetDate), [sessions, targetDate])

  const shiftWeek = useCallback(
    (direction: number) => {
      store.setState(({ date: prev }) => {
        const lastMonday = getLastMonday(prev)
        lastMonday.setDate(lastMonday.getDate() + 7 * direction)
        return { date: lastMonday }
      })
    },
    [store],
  )

  return { week, shiftWeek, selectDate, targetDate }
}
