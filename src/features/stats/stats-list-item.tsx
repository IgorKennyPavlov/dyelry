import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { IWeeklyMuscleStats, TSideTotals } from './weekly-stats'

import { MusclesReadable } from '@/global/constants'

interface IStatsListItemProps {
  item: IWeeklyMuscleStats
}

export const StatsListItem = ({ item }: IStatsListItemProps) => {
  const { t, i18n } = useTranslation()
  const { muscle, sets, volume, tension, exposure } = item
  const format = (value: number, maximumFractionDigits: number) => value.toLocaleString(i18n.language, { maximumFractionDigits })
  const formatSides = ([left, right]: TSideTotals, unit: string, maximumFractionDigits: number) => {
    if (left === right) return left === null ? '--' : t(unit, { value: format(left, maximumFractionDigits) })

    const leftValue = left === null ? '--' : format(left, maximumFractionDigits)
    const rightValue = right === null ? '--' : format(right, maximumFractionDigits)
    return t(unit, { value: t('list.stats.sideTotals', { left: leftValue, right: rightValue }) })
  }
  const metrics = [
    { label: t('list.stats.volume'), value: formatSides(volume, 'units.repVolume', 0) },
    { label: t('list.stats.tension'), value: formatSides(tension, 'units.seconds', 2) },
    { label: t('list.stats.exposure'), value: formatSides(exposure, 'units.loadExposure', 2) },
  ]

  return (
    <View className="mb-3 gap-2 rounded-lg border border-outline-row px-3 py-3">
      <View className="flex-row justify-between gap-3">
        <Text className="flex-1 text-content-primary font-semibold">{t(MusclesReadable.get(muscle) ?? '')}</Text>
        <Text className="text-content-primary">{t('list.stats.setCount', { count: sets })}</Text>
      </View>
      {metrics.map(({ label, value }) => (
        <View key={label} className="flex-row justify-between gap-3">
          <Text className="flex-1 text-content-primary">{label}</Text>
          <Text className="max-w-[55%] text-right text-content-primary">{value}</Text>
        </View>
      ))}
    </View>
  )
}
