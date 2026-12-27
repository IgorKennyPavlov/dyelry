import type { ISetProps } from '@/global/types'

export const achievedRate = (sets: ISetProps[], minutes: number) => {
  const load = sets.reduce((sum, set) => (set.start && set.end && !set.planned ? sum + (set.weight ?? 0) * (set.reps ?? 0) : sum), 0)
  return load && minutes ? Math.round(load / minutes) : undefined
}
