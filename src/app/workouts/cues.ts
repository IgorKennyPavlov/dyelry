import { currentRest } from './sequences/follow'

import type { ISessionProps, ISetProps } from '@/shared/types'

export interface ICue {
  at: number
  upper: boolean
}

export const pendingCues = (sessions: ISessionProps[], now: number) => {
  const exercises = sessions.flatMap((session) => session.exercises ?? [])
  const holds = exercises.flatMap((exercise) => exercise.sets?.flatMap(holdCues) ?? [])
  const rest = currentRest(sessions)
  const restCue = rest?.end ? cueAfter(rest.end, rest.prescription?.restAfter) : []

  return [...holds, ...restCue].filter(({ at }) => Number.isFinite(at) && at > now)
}

const holdCues = ({ start, end, prescription }: ISetProps) => {
  const target = prescription?.duration
  if (!start || end || !target || target === 'max') return []
  if (typeof target === 'number') return cueAfter(start, target)

  const [lower, upper] = target
  if (lower === upper) return cueAfter(start, lower)

  return [...cueAfter(start, lower), ...cueAfter(start, upper, lower !== null)]
}

const cueAfter = (start: Date, seconds?: number | null, upper = false): ICue[] =>
  seconds === undefined || seconds === null ? [] : [{ at: Number(start) + seconds * 1000, upper }]

export const scheduleCue = (cue: ICue, play: (upper: boolean) => void) => {
  let timer: ReturnType<typeof setTimeout>

  const check = () => {
    const delay = cue.at - Date.now()
    if (delay > 0) timer = setTimeout(check, Math.min(delay, 2147483647))
    else play(cue.upper)
  }

  check()

  return () => clearTimeout(timer)
}
