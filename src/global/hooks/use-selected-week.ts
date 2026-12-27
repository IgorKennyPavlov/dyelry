import type { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useCallback, useMemo, useState } from 'react'

import { getLastMonday, getWeek } from './weekly-sessions'
import type { ISessionProps } from '../types'

export const useSelectedWeek = (sessions: ISessionProps[]) => {
  const [targetDate, setTargetDate] = useState(() => getLastMonday(new Date()))

  const selectDate = useCallback((event: DateTimePickerEvent, date?: Date) => event.type === 'set' && date && setTargetDate(date), [])

  const week = useMemo(() => getWeek(sessions, targetDate), [sessions, targetDate])

  const shiftWeek = useCallback((direction: number) => {
    setTargetDate((prev) => {
      const lastMonday = getLastMonday(prev)
      lastMonday.setDate(lastMonday.getDate() + 7 * direction)
      return lastMonday
    })
  }, [])

  return { week, shiftWeek, selectDate, targetDate }
}
