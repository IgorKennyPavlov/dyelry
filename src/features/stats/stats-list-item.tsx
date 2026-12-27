import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { IWeeklyMuscleStats } from './weekly-stats'

interface IStatsListItemProps {
  item: IWeeklyMuscleStats
}

export const StatsListItem = ({ item }: IStatsListItemProps) => {
  const { t, i18n } = useTranslation()
  const [left, right] = item.exposure
  const format = (value: number | null) => (value === null ? '--' : value.toLocaleString(i18n.language, { maximumFractionDigits: 2 }))
  const value = left === right ? format(left) : t('list.stats.sideTotals', { left: format(left), right: format(right) })

  return (
    <View className="gap-1 p-2">
      <Text className="text-base font-semibold text-content-primary">{t('list.stats.exposure')}</Text>
      <Text className="text-base text-content-primary">
        {left === null && right === null ? t('progress.unavailable') : t('units.loadExposure', { value })}
      </Text>
    </View>
  )
}
