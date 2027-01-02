import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { earned, levelFor } from './experience'
import { useGame } from './game-provider'
import { RefreshControl } from './refresh-control'
import { calendarDay } from '../period/period'
import { useProgress } from '../progress-provider'

interface IExperienceSummaryProps {
  periodXP?: number
}

export const ExperienceSummary = ({ periodXP }: IExperienceSummaryProps) => {
  const { snapshot } = useGame()
  const { range } = useProgress()
  const { t, i18n } = useTranslation()

  if (!snapshot) return <RefreshControl />

  const lifetime = earned(snapshot.days)
  const level = levelFor(lifetime)
  const xp = (n: number) => Math.round(n).toLocaleString(i18n.language) + ' XP'
  const partial = range && calendarDay(range.until) - 1 > snapshot.checked

  return (
    <View className="rounded-2xl gap-2 p-3 bg-surface-menu">
      <RefreshControl>
        <Text className="text-xl font-bold text-content-primary">
          {t('game.level')} {level.level} · {xp(lifetime)}
        </Text>
      </RefreshControl>

      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, now: Math.round(level.progress), max: level.cost }}
        accessibilityLabel={t('game.level')}
        className="h-3 bg-surface-app overflow-hidden rounded-full"
      >
        <View className="h-full bg-action-primary rounded-full" style={{ width: `${(level.progress / level.cost) * 100}%` }} />
      </View>
      <Text className="text-content-primary">{t('game.remaining', { value: xp(level.remaining) })}</Text>
      <Text className="text-lg font-semibold text-content-primary">
        {t('game.period')} · {periodXP === undefined ? t('game.unchecked') : xp(periodXP)}
      </Text>
      {partial && <Text className="text-content-primary">{t('game.partial')}</Text>}
    </View>
  )
}
