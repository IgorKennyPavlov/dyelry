import type { TAdjustment } from '@/shared/body-load'
import type { TSide, TFeel } from '@/shared/constants'
import type { TTarget, TPrescription } from '@/shared/prescription'
import { prescriptionSchema } from '@/shared/prescription'

type TMode = 'none' | 'exact' | 'range' | 'max' | 'min'

const mode = (v: TTarget): TMode => (v === undefined ? 'none' : Array.isArray(v) ? 'range' : typeof v === 'number' ? 'exact' : v)

const text = (v: TTarget) => (Array.isArray(v) ? String(v[0] ?? '') : typeof v === 'number' ? String(v) : '')

const high = (v: TTarget) => (Array.isArray(v) ? String(v[1] ?? '') : '')

export const targetDraft = (p: TPrescription = {}, side?: TSide) => {
  const b = p.bodyLoad
  const a = b && b.kind !== 'only' ? b.amount : p.weight
  const n = p.reps ?? p.duration

  return {
    side: (side ?? p.side ?? 'any') as TSide | 'any',
    effort: (p.effort ?? 'any') as TFeel | 'any',
    kind: (b?.kind ?? 'any') as TAdjustment | 'any',
    load: mode(a),
    loadLow: text(a),
    loadHigh: high(a),
    count: mode(n),
    countLow: text(n),
    countHigh: high(n),
    rest: String(p.restAfter ?? ''),
    comment: p.comment ?? '',
  }
}

export type TTargetDraft = ReturnType<typeof targetDraft>

const num = (s: string) => (s.trim() ? Number(s.trim().replace(',', '.')) : null)

const metric = (mode: TMode, a: string, b: string) =>
  mode === 'range' ? [num(a), num(b)] : mode === 'exact' ? num(a) : mode === 'none' ? undefined : mode

export const parseTarget = (d: TTargetDraft, timed: boolean, body: boolean) => {
  const load = metric(d.load, d.loadLow, d.loadHigh),
    count = metric(d.count, d.countLow, d.countHigh)
  const bodyLoad = d.kind === 'any' ? undefined : d.kind === 'only' ? { kind: d.kind } : { kind: d.kind, amount: load }

  return prescriptionSchema.safeParse({
    ...(body ? bodyLoad && { bodyLoad } : load !== undefined && { weight: load }),
    ...(count !== undefined && { [timed ? 'duration' : 'reps']: count }),
    ...(d.side !== 'any' && { side: d.side }),
    ...(d.effort !== 'any' && { effort: d.effort }),
    ...(d.rest.trim() && { restAfter: num(d.rest) }),
    ...(d.comment.trim() && { comment: d.comment.trim() }),
  })
}
