import { getSessionInterval } from '@/shared/helpers'
import type { ISessionProps } from '@/shared/types'

export const getLastMonday = (date: Date) => {
  const monday = new Date(date)
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7))
  monday.setHours(0, 0, 0, 0)
  return monday
}

export const getWeek = (sessions: ISessionProps[], targetDate: Date) => {
  const monday = getLastMonday(targetDate)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  const weekSessions = sessions.filter((session) => {
    const [start] = getSessionInterval(session)
    return !start || (start >= monday && start <= sunday)
  })
  return { monday, sunday, weekSessions }
}

export const filterSessions = (sessions: ISessionProps[], query: string) => {
  const term = query.trim().toLowerCase()
  if (!term) return sessions
  return sessions.filter(
    ({ title, exercises }) => title?.toLowerCase().includes(term) || exercises?.some((exercise) => exercise.title.toLowerCase().includes(term)),
  )
}
