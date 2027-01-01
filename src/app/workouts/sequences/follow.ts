import { configuration, type TMovements } from '@/shared/movements'
import { inSequence, sequenceRows, sameSet, type TSequence, type TRef, listedSets } from '@/shared/sequences'
import type { ISessionProps } from '@/shared/types'

export const progress = (workout: ISessionProps, seq: TSequence, settings: TMovements) => {
  const rows = sequenceRows(workout, seq)
  const performed = rows.filter((r) => r.set.end).sort((a, b) => Number(a.set.end) - Number(b.set.end))
  const next = rows.find((r) => r.set.start && !r.set.end) ?? rows.find((r) => !r.set.start)

  const pending = performed.filter(
    ({ set, exercise }) =>
      (!set.bodyLoad && set.weight === undefined) || (configuration(settings, exercise.title)?.trackingMode !== 'Time' && set.reps === undefined),
  )

  return { rows, performed, next, pending }
}

export const currentRest = (workouts: ISessionProps[]) => {
  const latest = workouts
    .flatMap(listedSets)
    .filter((r) => r.set.start)
    .sort((a, b) => Number(b.set.start) - Number(a.set.start))[0]

  return latest?.set.end ? latest.set : undefined
}

export const reviewPosition = (workout: ISessionProps | undefined, ref: TRef, settings: TMovements) => {
  const seq = workout && inSequence(workout, ref)
  if (!workout || !seq) return

  const state = progress(workout, seq, settings)
  const index = state.performed.findIndex((r) => sameSet(r, ref))

  return { seq, ...state, index, row: state.performed[index], remaining: state.pending.filter((r) => !sameSet(r, ref)) }
}
