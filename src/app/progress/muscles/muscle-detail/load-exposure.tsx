import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { IWeeklyMuscleStats } from '@/app/progress/report/workload'

interface ILoadExposureProps {
  item: IWeeklyMuscleStats
}

export const LoadExposure = ({ item }: ILoadExposureProps) => {
  const { t, i18n } = useTranslation()
  const [left, right] = item.exposure
  const format = (value: number | null) => (value === null ? '--' : value.toLocaleString(i18n.language, { maximumFractionDigits: 2 }))
  const value = left === right ? format(left) : t('list.stats.sideTotals', { left: format(left), right: format(right) })

  return (
    <View className="min-h-[48px] flex-row items-center gap-2 py-2">
      <Text className="flex-1 text-base font-semibold text-content-primary">{t('list.stats.exposure')}</Text>
      <Text className="max-w-[60%] text-right text-base tabular-nums text-content-primary">
        {left === null && right === null ? t('progress.unavailable') : t('units.loadExposure', { value })}
      </Text>
    </View>
  )
}
