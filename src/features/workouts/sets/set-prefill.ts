import type { TAdjustment } from '@/global/body-load'
import type { TSide } from '@/global/constants'
import type { ISessionProps, ISetProps } from '@/global/types'

interface IPrefillRequest {
  sessions: ISessionProps[]
  sessionID: string
  exerciseID: string
  title: string
  target: ISetProps
  timed: boolean
  unilateral: boolean
  side?: TSide
}

interface ISuggestion {
  source: 'sameSession' | 'previousSession'
  weight: string
  reps?: string
}

export const suggestSet = ({ sessions, sessionID, exerciseID, title, target, timed, unilateral, side }: IPrefillRequest): ISuggestion | undefined => {
  const cutoff = Number(target.start)
  if (
    target.planned ||
    !(Number(target.end) >= cutoff) ||
    !Number.isFinite(cutoff) ||
    target.bodyLoad ||
    target.weight !== undefined ||
    target.reps !== undefined ||
    target.feels !== undefined ||
    target.comment !== undefined ||
    (unilateral && !side)
  )
    return

  let latest = -Infinity
  let suggestion: ISuggestion | undefined
  sessions.forEach((session) => {
    const same = session.id === sessionID
    session.exercises?.forEach((exercise) => {
      if (exercise.title !== title) return
      exercise.sets?.forEach((set) => {
        const end = Number(set.end)
        if (
          (same && exercise.id === exerciseID && set.id === target.id) ||
          set.planned ||
          (unilateral && set.side !== side) ||
          !(Number(set.start) <= end && end <= cutoff) ||
          !Number.isFinite(set.weight) ||
          (!timed && !Number.isFinite(set.reps))
        )
          return
        const source = same ? 'sameSession' : 'previousSession'
        if (!same && suggestion?.source === 'sameSession') return
        if (suggestion?.source === source && end <= latest) return
        latest = end
        suggestion = { source, weight: String(set.weight), ...(!timed && { reps: String(set.reps) }) }
      })
    })
  })
  return suggestion
}

type THintSource = ISuggestion['source']
interface IBodySuggestion {
  bodySource?: THintSource
  adjustmentSource?: THintSource
  repsSource?: THintSource
  body?: string
  kind?: TAdjustment
  amount?: string
  reps?: string
}

export const suggestBodySet = ({
  sessions,
  sessionID,
  exerciseID,
  title,
  target,
  timed,
  unilateral,
  side,
}: IPrefillRequest): IBodySuggestion | undefined => {
  const cutoff = Number(target.start)
  if (target.planned || !Number.isFinite(cutoff) || !(Number(target.end) >= cutoff) || target.weight !== undefined) return
  const candidates = sessions
    .flatMap(
      (session) =>
        session.exercises?.flatMap(
          (exercise) =>
            exercise.sets?.flatMap((set) => {
              const end = Number(set.end)
              const local = session.id === sessionID
              if (set.planned || !(Number(set.start) <= end && end <= cutoff) || (local && exercise.id === exerciseID && set.id === target.id))
                return []
              const matches = exercise.title === title && (!unilateral || (!!side && set.side === side))
              return [{ set, local, matches, end }]
            }) ?? [],
        ) ?? [],
    )
    .sort((a, b) => Number(b.local) - Number(a.local) || b.end - a.end)
  const mass = candidates.find((x) => x.set.bodyLoad)
  const adjustment = candidates.find((x) => x.matches && x.set.bodyLoad)
  const repetitions = candidates.find((x) => x.matches && Number.isFinite(x.set.reps))
  const source = (local: boolean): THintSource => (local ? 'sameSession' : 'previousSession')
  const values: IBodySuggestion = {}
  if (!target.bodyLoad && mass?.set.bodyLoad) {
    values.body = String(mass.set.bodyLoad.body)
    values.bodySource = source(mass.local)
  }
  if (!target.bodyLoad && adjustment?.set.bodyLoad) {
    const load = adjustment.set.bodyLoad
    values.kind = load.kind
    values.adjustmentSource = source(adjustment.local)
    if (load.kind !== 'only') values.amount = String(load.amount)
  }
  if (!timed && target.reps === undefined && typeof repetitions?.set.reps === 'number') {
    values.reps = String(repetitions.set.reps)
    values.repsSource = source(repetitions.local)
  }
  return Object.keys(values).length ? values : undefined
}
