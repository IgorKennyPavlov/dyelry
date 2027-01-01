import type { IExerciseProps } from '@/shared/types'

export const timerState = (exercise: IExerciseProps | undefined, id?: string) => {
  if (!exercise) return null
  const sets = exercise.sets ?? []
  const index = id === undefined ? sets.length : sets.findIndex((set) => set.id === id)
  const set = sets[index]
  if (id !== undefined && (!id || !set || set.end)) return null
  if (!set?.start && sets.some((candidate) => candidate.start && !candidate.end)) return null
  return { number: index + 1, start: set?.start }
}

export const formatElapsed = (seconds: number): string => {
  if (!Number.isInteger(seconds)) return formatElapsed(Math.floor(seconds)) + String(seconds).slice(String(Math.floor(seconds)).length)
  const minutes = Math.floor(seconds / 60)
  const parts = minutes >= 60 ? [Math.floor(minutes / 60), minutes % 60] : [minutes]
  return [...parts, seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
}
