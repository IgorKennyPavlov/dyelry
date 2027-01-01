import { currentRest } from './sequences/follow'

import type { ISessionProps } from '@/shared/types'

export interface ICue {
  at: number
  upper: boolean
}

export const pendingCues = (sessions: ISessionProps[], now: number) => {
  const cues: ICue[] = []

  const add = (since: Date, value?: number | null, upper = false) => {
    if (value === undefined || value === null) return

    const at = Number(since) + value * 1000
    if (Number.isFinite(at) && at > now) cues.push({ at, upper })
  }

  sessions.forEach((s) =>
    s.exercises?.forEach((e) =>
      e.sets?.forEach((set) => {
        const target = set.prescription?.duration
        if (!set.start || set.end || !target || target === 'max') return
        if (typeof target === 'number') return add(set.start, target)

        const [lo, hi] = target
        add(set.start, lo)
        if (hi !== lo) add(set.start, hi, lo !== null)
      }),
    ),
  )

  const rest = currentRest(sessions)
  if (rest?.end) add(rest.end, rest.prescription?.restAfter)

  return cues
}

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
