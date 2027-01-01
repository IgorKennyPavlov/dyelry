import type { TMuscle, TTrackingMode } from '@/shared/constants'
import { bodyWeightRateSchema, exerciseDataFormSchema } from '@/shared/schemas'
import type { IExerciseDataProps } from '@/shared/types'

export interface ILoadingDistributionItem {
  key: TMuscle
  value: string
}

export interface ISettingsDraft {
  trackingMode: TTrackingMode
  tensionPercentage: string
  unilateral: boolean
  bodyweight: boolean
  bodyWeightRate: string
  loadingDistribution: ILoadingDistributionItem[]
}

export const parseSettings = (formValues: ISettingsDraft, targetExerciseData?: IExerciseDataProps): string | IExerciseDataProps => {
  const savedRate = targetExerciseData?.bodyWeightRate
  if (formValues.loadingDistribution.some(({ key, value }) => !value.trim() && targetExerciseData?.loadingDistribution[key] !== null)) {
    return 'alert.fillRequired'
  }

  const enabled = formValues.bodyweight
  const unchanged = typeof savedRate === 'number' && formValues.bodyWeightRate.trim() === String(savedRate)
  const parsed = bodyWeightRateSchema.safeParse(formValues.bodyWeightRate)
  if (enabled && !unchanged && !parsed.success) {
    return 'bodyweight.invalid'
  }

  const rate = enabled ? (unchanged ? savedRate : parsed.data) : savedRate === null ? null : undefined
  const result = exerciseDataFormSchema.safeParse({ ...formValues, bodyWeightRate: String(rate ?? '') })

  if (!result.success) {
    const issue = result.error.issues[0]
    if (issue?.path[0] === 'tensionPercentage') {
      return 'alert.invalidTensionPercentage'
    } else if (issue?.message === '100PercentOverflow') {
      return 'alert.100PercentOverflow'
    } else if (issue?.message === 'removeDuplicates') {
      return 'alert.removeDuplicates'
    } else {
      return 'alert.fillRequired'
    }
  }

  const { trackingMode, tensionPercentage, unilateral, loadingDistribution } = result.data
  const distribution: IExerciseDataProps['loadingDistribution'] = {}

  loadingDistribution.forEach(({ key, value }) => {
    if (value.trim()) distribution[key] = Number(value)
    else if (targetExerciseData?.loadingDistribution[key] === null) distribution[key] = null
  })

  return { ...targetExerciseData, trackingMode, tensionPercentage, unilateral, bodyWeightRate: rate, loadingDistribution: distribution }
}
