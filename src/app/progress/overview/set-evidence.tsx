import { useTranslation } from 'react-i18next'
import { Text, View, Pressable } from 'react-native'

import { dateText, sourceKey, tension, timing, type TLift } from './evidence'
import { useProgressNavigation } from '../use-progress-navigation'

import { FeelsReadable, SidesReadable } from '@/shared/constants'

interface IEvidenceProps {
  sets: TLift[]
  close?: () => void
  archived?: boolean
}

export const SetEvidence = ({ sets, close, archived }: IEvidenceProps) => {
  const { t, i18n } = useTranslation()
  const nav = useProgressNavigation()
  const time = timing(sets)
  const format = (n: number) => n.toLocaleString(i18n.language, { maximumFractionDigits: 2 })

  return (
    <View className="gap-1">
      <Text className="text-base font-semibold text-content-primary">
        {dateText(sets[0].day)} · {sets[0].movement}
      </Text>
      {sets.map((s, i) => {
        const effort = s.effort && t(FeelsReadable.get(s.effort)!)
        const side = s.side && t(SidesReadable.get(s.side)!)
        const seconds = tension(s)
        const label = [
          side,
          s.body && t('game.body'),
          s.kg !== undefined && format(s.kg) + ' ' + t('game.kg'),
          !s.timed && s.amount !== undefined && '× ' + s.amount,
          s.seconds !== undefined && t('units.seconds', { value: format(s.seconds) }),
          effort,
        ]
          .filter(Boolean)
          .join(' · ')

        return (
          <Pressable
            key={sourceKey(s)}
            disabled={archived}
            accessibilityRole={archived ? 'text' : 'button'}
            className="min-h-[48px] justify-center py-1 border-b border-outline-row"
            onPress={() => {
              close?.()
              nav.push('ReviewSet', { sessionID: s.session, exerciseID: s.exercise, setID: s.set })
            }}
          >
            {i > 0 && time && (
              <Text className="text-content-primary">
                {t('game.rest')} · {t('units.seconds', { value: format(time.gaps[i - 1]) })}
              </Text>
            )}
            <Text className="text-base text-content-primary">{'#' + (s.position + 1) + '   ' + label}</Text>
            {seconds !== undefined && (
              <Text className="text-content-primary">
                {t('progress.tension')} · {t('units.seconds', { value: format(seconds) })}
              </Text>
            )}
          </Pressable>
        )
      })}
      {time && sets.length > 1 && (
        <Text className="text-content-primary">
          {t('game.elapsed')} · {t('units.seconds', { value: format(time.elapsed) })} {t('game.rest')} ·{' '}
          {t('units.seconds', { value: format(time.rest) })}
        </Text>
      )}
    </View>
  )
}
