import { reportWeight } from '@/shared/body-load'
import type { ISetProps } from '@/shared/types'

export const achievedRate = (sets: ISetProps[], minutes: number, rate?: number | null) => {
  const volumes = sets.flatMap((set) => {
    const kg = reportWeight(set, rate)
    return set.start && set.end && kg !== undefined && typeof set.reps === 'number' ? [kg * set.reps] : []
  })
  return volumes.length && minutes ? Math.round(volumes.reduce((a, b) => a + b, 0) / minutes) : undefined
}
