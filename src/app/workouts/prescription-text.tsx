import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { formatElapsed } from '@/app/sessions/set-timer/timer-state'
import { FeelsReadable, SidesReadable } from '@/shared/constants'
import type { TTarget, TPrescription } from '@/shared/prescription'

interface IProps {
  value?: TPrescription
}

export const PrescriptionText = ({ value: p }: IProps) => {
  const { t } = useTranslation()
  if (!p) return null

  const show = (v: TTarget, unit: string) => {
    const time = unit === 'units.seconds'

    const fmt = (n: number) => (time && Number.isInteger(n) ? formatElapsed(n) : t(unit, { value: n }))

    if (v === 'max' && time) return t('program.maxTime')
    if (v === 'max' && unit === 'workout.reps') return t('program.amrap')
    if (typeof v === 'number') return fmt(v)
    if (typeof v === 'string') return t('plan.' + v) + ' ' + fmt(1).replace('1', '').trim()
    if (v) {
      const [lo, hi] = v
      if (lo === null && hi !== null) return t('plan.atMost') + ' ' + fmt(hi)
      if (hi === null && lo !== null) return t('plan.atLeast') + ' ' + fmt(lo)

      return (time ? fmt(lo!) : lo) + ' - ' + fmt(hi!)
    }
  }

  const b = p.bodyLoad

  const values = [
    p.side && t(SidesReadable.get(p.side)!),
    show(p.weight, 'workout.kg'),
    b && t('bodyweight.' + b.kind) + (b.kind === 'only' ? '' : ' ' + show(b.amount, 'workout.kg')),
    show(p.reps, 'workout.reps'),
    show(p.duration, 'units.seconds'),
    p.effort && t(FeelsReadable.get(p.effort)!),
    p.restAfter !== undefined && t('plan.restLabel') + ' ' + show(p.restAfter, 'units.seconds'),
  ].filter(Boolean)

  return (
    <Text className="text-base font-medium text-content-primary py-1">
      {[values.length ? t('plan.target') + ' · ' + values.join(' · ') : '', p.comment].filter(Boolean).join('\n')}
    </Text>
  )
}
