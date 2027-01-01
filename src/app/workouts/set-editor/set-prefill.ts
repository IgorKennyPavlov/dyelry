import type { TAdjustment } from '@/shared/body-load'
import type { TSide } from '@/shared/constants'
import { suggestedMetric } from '@/shared/prescription'
import type { ISessionProps, ISetProps } from '@/shared/types'

interface IPrefillRequest {
  session: ISessionProps
  exerciseID: string
  target: ISetProps
  timed: boolean
  unilateral: boolean
  enabled?: boolean
  side?: TSide
}

interface ISuggestion {
  weight?: string
  reps?: string
}

interface IBodySuggestion {
  body?: string
  kind?: TAdjustment
  amount?: string
  reps?: string
}

const completed = (set: ISetProps) =>
  !set.planned && Number.isFinite(Number(set.start)) && Number.isFinite(Number(set.end)) && Number(set.start) <= Number(set.end)

const previousSets = ({ session, exerciseID, target, unilateral, side }: IPrefillRequest) => {
  if (unilateral && !side) return []

  const exercise = session.exercises?.find((entry) => entry.id === exerciseID)

  return (
    exercise?.sets?.filter(
      (set) => set.id !== target.id && (!unilateral || set.side === side) && completed(set) && Number(set.end) <= Number(target.start),
    ) ?? []
  )
}

const latest = (sets: ISetProps[], matches: (set: ISetProps) => boolean) =>
  sets.reduce<ISetProps | undefined>((best, set) => (matches(set) && (!best || Number(set.end) > Number(best.end)) ? set : best), undefined)

export const suggestSet = (request: IPrefillRequest): ISuggestion | undefined => {
  const { target, timed } = request
  if (target.prescription && completed(target) && !target.bodyLoad) {
    const sets = request.enabled === false ? [] : previousSets(request)

    const previous = (key: 'weight' | 'reps') => {
      if (target[key] !== undefined) return

      const old = latest(sets, (s) => Number.isFinite(s[key]))?.[key]

      return suggestedMetric(target.prescription?.[key], typeof old !== 'number' ? undefined : String(old))
    }

    const weight = previous('weight'),
      reps = timed ? undefined : previous('reps')

    return weight === undefined && reps === undefined ? undefined : { weight, reps }
  }
  if (
    request.enabled === false ||
    !completed(target) ||
    target.bodyLoad ||
    target.weight !== undefined ||
    target.reps !== undefined ||
    target.feels !== undefined ||
    target.comment !== undefined
  )
    return

  const previous = latest(previousSets(request), (set) => Number.isFinite(set.weight) && (timed || Number.isFinite(set.reps)))
  if (!previous) return

  return { weight: String(previous.weight), ...(!timed && { reps: String(previous.reps) }) }
}

// The lifter's own measurement can come from another exercise or side in this session.
const latestBodyWeight = ({ session, exerciseID, target }: IPrefillRequest) => {
  const measurements =
    session.exercises?.flatMap(
      (exercise) => exercise.sets?.filter((set) => set.bodyLoad && (exercise.id !== exerciseID || set.id !== target.id)) ?? [],
    ) ?? []

  return latest(measurements, (set) => completed(set) && Number(set.end) <= Number(target.start))?.bodyLoad?.body
}

export const suggestBodySet = (request: IPrefillRequest): IBodySuggestion | undefined => {
  const { target, timed } = request
  if (!completed(target) || target.weight !== undefined) return

  const sets = request.enabled === false ? [] : previousSets(request)
  const values: IBodySuggestion = {}
  if (!target.bodyLoad) {
    const body = request.enabled === false ? undefined : latestBodyWeight(request)
    if (body !== undefined) values.body = String(body)
    const load = latest(sets, (set) => !!set.bodyLoad)?.bodyLoad
    const spec = target.prescription?.bodyLoad
    if (spec) {
      values.kind = spec.kind
      if (spec.kind !== 'only') {
        const prev = load?.kind === spec.kind ? String(load.amount) : undefined
        values.amount = suggestedMetric(spec.amount, prev)
      }
    } else if (load) {
      values.kind = load.kind
      if (load.kind !== 'only') values.amount = String(load.amount)
    }
  }

  if (!timed && target.reps === undefined) {
    const previous = latest(sets, (set) => Number.isFinite(set.reps))
    const reps = suggestedMetric(target.prescription?.reps, previous ? String(previous.reps) : undefined)
    if (reps !== undefined) values.reps = reps
  }
  return Object.keys(values).length ? values : undefined
}
