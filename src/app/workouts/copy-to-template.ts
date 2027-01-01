import { getCompletedSetSeconds } from '@/shared/helpers'
import { configuration, type TMovements } from '@/shared/movements'
import { prescriptionSchema, type TPrescription } from '@/shared/prescription'
import { remapSequences } from '@/shared/sequences'
import type { ISessionProps, ISetProps } from '@/shared/types'

export type TCopyTargets = 'structure' | 'original' | 'recorded'

export interface ICopyOptions {
  mode?: TCopyTargets
  selected?: string[]
  settings?: TMovements
  planned?: boolean
  template?: boolean
}

export const recordedTargets = (set: ISetProps, timed: boolean): TPrescription | undefined => {
  if (set.planned || !set.start || !set.end) return

  const p: TPrescription = {}
  const load = set.bodyLoad
  if (load) p.bodyLoad = load.kind === 'only' ? { kind: 'only' } : { kind: load.kind, amount: load.amount }
  else if (typeof set.weight === 'number' && set.weight >= 0) p.weight = set.weight
  const seconds = getCompletedSetSeconds(set)
  if (timed && seconds && seconds > 0) p.duration = Number(seconds.toFixed(3))
  if (!timed && typeof set.reps === 'number' && Number.isInteger(set.reps) && set.reps >= 0) p.reps = set.reps

  return Object.keys(p).length ? prescriptionSchema.parse(p) : undefined
}

export const duplicateWorkout = (source: ISessionProps, createID: () => string, options: ICopyOptions): ISessionProps => {
  const { mode, settings = {}, selected, template } = options

  const guidance = (item: Pick<ISessionProps, 'guidance' | 'comment'>) => {
    const value = mode === 'original' && (item.guidance || (template && item.comment))
    return value ? { guidance: value } : {}
  }

  const result: ISessionProps = { id: createID(), ...guidance(source) }
  if (source.title !== undefined) result.title = source.title
  if (source.exercises)
    result.exercises = source.exercises
      .filter((ex) => !selected || selected.includes(ex.id))
      .map((ex) => {
        const timed = configuration(settings, ex.title)?.trackingMode === 'Time'

        return {
          id: createID(),
          title: ex.title,
          ...guidance(ex),
          ...(ex.sets && { sets: ex.sets.map((set) => copySet(set, createID(), timed, options)) }),
        }
      })

  if (source.sequences) result.sequences = remapSequences(source, result, createID, selected)

  return result
}

const copySet = (set: ISetProps, id: string, timed: boolean, { mode, planned }: ICopyOptions): ISetProps => {
  const target = mode === 'original' ? set.prescription : mode === 'recorded' ? recordedTargets(set, timed) : undefined
  const side = target?.side ?? set.side

  const copy: ISetProps = { id }
  if (planned) copy.planned = true
  if (side) copy.side = side
  if (target) copy.prescription = JSON.parse(JSON.stringify(target)) as TPrescription
  return copy
}

export const copyToTemplate = (source: ISessionProps, createID: () => string, copyLabel: string, options: ICopyOptions = {}): ISessionProps => {
  const copy = duplicateWorkout(source, createID, options)
  copy.title = (copy.title ?? '') + '(' + copyLabel + ')'

  return copy
}

export const appendTemplate = (workout: ISessionProps, source: ISessionProps, createID: () => string, planned: boolean) => {
  const copy = duplicateWorkout(source, createID, { planned, template: true, mode: 'original' })

  const exercises = [...(workout.exercises ?? []), ...(copy.exercises ?? [])]
  const next = { ...workout, exercises }
  if (copy.sequences) next.sequences = [...(workout.sequences ?? []), ...copy.sequences]
  if (copy.guidance) next.guidance = [workout.guidance, copy.guidance].filter(Boolean).join('\n')

  return next
}
