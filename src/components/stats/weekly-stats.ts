import { MusclesReadable, Sides } from '../../global/constants'
import { getSessionInterval } from '../../global/helpers'
import type { IExerciseDataProps, ISetProps, ISessionProps } from '../../global/types'

const getRawWeight = (sets?: ISetProps[]) => sets?.reduce((total, set) => total + (set.weight ?? 0) * (set.reps ?? 0), 0) ?? 0

export const getWeeklyStats = (sessions: ISessionProps[], exerciseData: Record<string, IExerciseDataProps>, now = new Date()) => {
  const weekAgo = new Date(now)
  weekAgo.setDate(weekAgo.getDate() - 7)
  const totals = new Map([...MusclesReadable.keys()].map((muscle) => [muscle, { sets: 0, left: 0, right: 0 }]))

  let hasDescribedExercise = false
  for (const session of sessions) {
    const [start] = getSessionInterval(session)
    if (!start || start < weekAgo) continue

    for (const { title, sets } of session.exercises ?? []) {
      if (!Object.hasOwn(exerciseData, title)) continue
      hasDescribedExercise = true
      const { bodyWeightRate, loadingDistribution } = exerciseData[title]
      const left = sets?.filter(({ side }) => side === undefined || side === Sides.Left)
      const right = sets?.filter(({ side }) => side === undefined || side === Sides.Right)
      const rate = bodyWeightRate ?? 100
      const leftWeight = Math.round((getRawWeight(left) / 100) * rate)
      const rightWeight = Math.round((getRawWeight(right) / 100) * rate)

      for (const [muscle, total] of totals) {
        const share = loadingDistribution[muscle]
        if (share === undefined) continue
        total.sets += sets?.length ?? 0
        total.left += Math.round((leftWeight / 100) * (share ?? 0))
        total.right += Math.round((rightWeight / 100) * (share ?? 0))
      }
    }
  }

  if (!hasDescribedExercise) return undefined

  return [...totals]
    .filter(([, total]) => total.sets > 0)
    .map(([muscle, { sets, left, right }]) => ({ muscle, sets, weight: [left, right] as [number, number] }))
    .sort((a, b) => a.sets - b.sets)
}
