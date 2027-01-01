import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import type { headline } from './comparison'
import { dateText, timing, type TLift } from './evidence'
import { SetEvidence } from './set-evidence'

import { ActionIcon } from '@/shared/components/action-icon'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { FeelsReadable } from '@/shared/constants'

interface IHighlightProps {
  change: NonNullable<ReturnType<typeof headline>>
}

export const Highlight = ({ change }: IHighlightProps) => {
  const { t } = useTranslation()
  const [show, setShow] = useState(false)
  const close = () => setShow(false)
  const title = change.after[0].movement + ' · ' + t('game.' + change.change)
  const reading = (sets: TLift[]) => {
    const first = sets[0]
    const same = sets.every((s) => s.kg === first.kg)
    const kg = (s: TLift) => Number(s.kg!.toFixed(2)) + ' ' + t('game.kg') + ' × '
    const amounts = sets.map((s) => (same ? '' : kg(s)) + s.amount + (s.timed ? ' s' : '')).join(' / ')
    const effort = Array.from(new Set(sets.map((s) => t(FeelsReadable.get(s.effort!)!)))).join(' / ')
    const rest = t('game.rest') + ' ' + t('units.seconds', { value: Math.round(timing(sets)!.rest) })
    return [dateText(first.day), (same ? kg(first) : '') + amounts, effort, sets.length > 1 && rest].filter(Boolean).join(' · ')
  }
  return (
    <>
      <Pressable className="flex-row items-center gap-2 p-3 bg-surface-menu rounded-2xl" accessibilityRole="button" onPress={() => setShow(true)}>
        <View className="flex-1 gap-1">
          <Text className="text-lg font-bold text-content-primary">{title}</Text>
          <Text className="text-base text-content-primary">{reading(change.after)}</Text>
          <Text className="text-content-primary">{reading(change.before)}</Text>
        </View>
        <ActionIcon name="next" size={20} />
      </Pressable>
      {show && (
        <DetailsSheet title={title} close={close}>
          <SetEvidence sets={change.after} close={close} />
          <SetEvidence sets={change.before} close={close} />
        </DetailsSheet>
      )}
    </>
  )
}
